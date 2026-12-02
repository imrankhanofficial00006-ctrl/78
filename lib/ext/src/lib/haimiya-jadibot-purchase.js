// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmExports = {};
const { getDatabase } = require("./haimiya-database.e8.js");
const { createDeposit, checkDeposit, cancelDeposit } = require("./haimiya-austinpay.js");
const { getJadibotPlans, findJadibotPlan } = require("./haimiya-jadibot-plans.js");
const { grantJadibotAccess, formatDurationLabel } = require("./haimiya-jadibot-access.js");
const { logger } = require("./haimiya-logger.e8.js");

const activePolls = new Map();

const POLL_INTERVAL_MS = 5000;
const MAX_POLL_MS = 16 * 60 * 1000;

function clearPendingTx(sender) {
  const db = getDatabase();
  const user = db.getUser(sender) || {};
  if (user.jadibotPendingTx) {
    db.setUser(sender, { ...user, jadibotPendingTx: null });
    db.save();
  }
}

function getPlans() {
  return getJadibotPlans();
}

function findPlan(code) {
  return findJadibotPlan(code);
}

/**
 * Mulai transaksi pembelian akses jadibot: bikin QRIS + mulai polling.
 * @returns {Promise<{transactionId, amount, qrString, qrImage, expiredAt, plan}>}
 */
async function startPurchase({ sock, sender, chat, plan }) {
  const deposit = await createDeposit(plan.price);

  const db = getDatabase();
  const user = db.getUser(sender) || {};
  user.jadibotPendingTx = {
    transactionId: deposit.transactionId,
    planCode: plan.code,
    // bug fix: chat zaroorat hai disimpan bhi (nahi hai sirf sender) supaya polling
    // jo di-resume baad restart (dekhein resumePendingPurchases) tahu ke
    // chat mana zaroori hai membalas, kyunke jadibotbuy sakta hai istemal hota hai di group.
    chat,
    createdAt: Date.now(),
  };
  db.setUser(sender, user);
  db.save();

  activePolls.set(deposit.transactionId, {
    sender,
    chat,
    plan,
    startedAt: Date.now(),
  });

  pollDeposit(sock, deposit.transactionId);

  return { ...deposit, plan };
}

/**
 * Batalkan transaksi jadibot yang masih pending.
 * bug fix: sebelumnya fungsi ini cuma menghapus state lokal (activePolls +
 * jadibotPendingTx) tanpa pernah memanggil cancelDeposit ke AustinPay, jadi
 * QRIS-nya tetap hidup di gateway. Kalau tetap dibayar setelah "dibatalkan",
 * tidak ada polling yang jalan lagi untuk memprosesnya -> user bayar tapi
 * akses tidak pernah aktif dan tidak ada notifikasi ke siapapun.
 * @param {string} sender
 * @param {object} [sock] - dipakai untuk memberi akses+notifikasi kalau
 *   ternyata transaksi sudah kepalang dibayar tepat sebelum sempat dibatalkan.
 * @returns {Promise<{ok:boolean, reason?:string}>}
 */
async function cancelPurchase(sender, sock) {
  const db = getDatabase();
  const user = db.getUser(sender) || {};
  const pending = user.jadibotPendingTx;
  if (!pending) return { ok: false, reason: "not_found" };

  const entry = activePolls.get(pending.transactionId);
  if (entry?.timer) clearTimeout(entry.timer);
  activePolls.delete(pending.transactionId);

  try {
    await cancelDeposit(pending.transactionId);
  } catch (e) {
    // Race condition: kemungkinan ho chuka dibayar tepat pehle sempat
    // dibatalkan di gateway. Mat buang transaksinya diam-diam — check karein
    // statusnya dulu, aur agar memang ho chuka paid, proses seperti
    // pembayaran normal supaya user tetap sakta hai akses.
    try {
      const status = await checkDeposit(pending.transactionId);
      if (status.status === "paid") {
        const plan = findJadibotPlan(pending.planCode);
        db.setUser(sender, { ...user, jadibotPendingTx: null });
        db.save();
        if (plan) {
          await onPaid(
            sock,
            { sender, chat: pending.chat || sender, plan },
            pending.transactionId,
          );
        }
        return { ok: false, reason: "already_paid" };
      }
    } catch { }
    logger.error(
      "JadibotPurchase",
      `Nakaam membatalkan deposit ${pending.transactionId} di AustinPay: ${e.message}`,
    );
  }

  db.setUser(sender, { ...user, jadibotPendingTx: null });
  db.save();
  return { ok: true };
}

function getPendingPurchase(sender) {
  const db = getDatabase();
  return db.getUser(sender)?.jadibotPendingTx || null;
}

function pollDeposit(sock, transactionId) {
  const entry = activePolls.get(transactionId);
  if (!entry) return;

  if (Date.now() - entry.startedAt > MAX_POLL_MS) {
    activePolls.delete(transactionId);
    // bug fix: sebelumnya jadibotPendingTx nahi pernah delete kiya gaya di sini, jadi
    // user zaroori hai .jadibotbuy cancel dulu secara manual pehle sakta hai khareedein dobara
    // walau transaksinya ho chuka jelas-jelas kedaluwarsa.
    clearPendingTx(entry.sender);
    notifyExpired(sock, entry);
    return;
  }

  entry.timer = setTimeout(async () => {
    try {
      const result = await checkDeposit(transactionId);

      if (result.status === "paid") {
        activePolls.delete(transactionId);
        await onPaid(sock, entry, transactionId);
        return;
      }

      if (result.status === "expired") {
        activePolls.delete(transactionId);
        clearPendingTx(entry.sender);
        await notifyExpired(sock, entry);
        return;
      }

      pollDeposit(sock, transactionId);
    } catch (e) {
      pollDeposit(sock, transactionId);
    }
  }, POLL_INTERVAL_MS);
}

async function onPaid(sock, entry, transactionId) {
  const db = getDatabase();
  const user = db.getUser(entry.sender) || {};
  user.jadibotPendingTx = null;
  db.setUser(entry.sender, user);
  db.save();

  let grantResult;
  try {
    grantResult = grantJadibotAccess(entry.sender, entry.plan.duration);
  } catch (e) {
    logger.error("JadibotPurchase", `Nakaam grant akses: ${e.message}`);
    try {
      await sock.sendMessage(entry.chat, {
        text:
          `⚠️ Pembayaran diterima tapi nakaam mengaktifkan akses automatic (${e.message}).\n` +
          `Hubungi owner ke sath menyertakan ID transaksi: ${transactionId}`,
      });
    } catch { }
    return;
  }

  const expiryText = grantResult.isLifetime
    ? "Permanent (selamanya)"
    : new Date(grantResult.expiresAt).toLocaleString("id-ID");

  try {
    await sock.sendMessage(entry.chat, {
      text:
        `✅ *Pembayaran diterima!*\n\n` +
        `> Paket: *${entry.plan.label}* (${formatDurationLabel(entry.plan.duration)})\n` +
        `> Akses jadibot on sampai: *${expiryText}*\n\n` +
        `Abhi aap sakta hai ketik \`.jadibot\` ke liye mengaktifkan bot di number aap.`,
    });
  } catch { }
}

/**
 * Lanjutkan polling semua transaksi jadibot yang masih pending saat bot
 * terakhir mati. bug fix: sebelumnya polling cuma hidup di memori
 * (activePolls), jadi begitu bot restart transaksi yang tersimpan di
 * jadibotPendingTx tidak ada yang melanjutkan cek statusnya — user yang bayar
 * setelah restart tidak dapat akses otomatis dan harus di-.jadibotplan grant
 * manual. Dipanggil sekali saat bot utama konek (connection === "open").
 * @param {object} sock
 */
function resumePendingPurchases(sock) {
  const db = getDatabase();
  const users = db.getAllUsers();
  let resumed = 0;

  for (const [num, user] of Object.entries(users)) {
    const pending = user?.jadibotPendingTx;
    if (!pending?.transactionId) continue;

    const sender = `${num}@s.whatsapp.net`;

    // Ho chuka pasti kedaluwarsa pehle bot sempat nyala dobara -> bersihkan saja,
    // nahi zaroorat hai notifikasi (nahi maujood hai gunanya, ye naya startup).
    if (Date.now() - (pending.createdAt || 0) > MAX_POLL_MS) {
      db.setUser(sender, { ...user, jadibotPendingTx: null });
      db.save();
      continue;
    }

    const plan = findJadibotPlan(pending.planCode);
    if (!plan) {
      logger.warn(
        "JadibotPurchase",
        `Paket "${pending.planCode}" ke liye transaksi tertunda ${pending.transactionId} ho chuka nahi maujood hai, transaksi dibersihkan`,
      );
      db.setUser(sender, { ...user, jadibotPendingTx: null });
      db.save();
      continue;
    }

    activePolls.set(pending.transactionId, {
      sender,
      chat: pending.chat || sender,
      plan,
      startedAt: pending.createdAt,
    });
    pollDeposit(sock, pending.transactionId);
    resumed++;
  }

  if (resumed > 0) {
    logger.info(
      "JadibotPurchase",
      `Melanjutkan polling ${resumed} transaksi jadibot jo abhi bhi pending`,
    );
  }
}

async function notifyExpired(sock, entry) {
  try {
    await sock.sendMessage(entry.chat, {
      text:
        `⌛ QRIS ke liye paket *${entry.plan.label}* ho chuka kedaluwarsa aur abhi nahi dibayar.\n\n` +
        `Ketik dobara command pembelian agar abhi bhi chahte hain aage barhein.`,
    });
  } catch { }
}

Object.defineProperty(__hmExports, "getPlans", { enumerable: true, get: () => getPlans });
Object.defineProperty(__hmExports, "findPlan", { enumerable: true, get: () => findPlan });
Object.defineProperty(__hmExports, "startPurchase", { enumerable: true, get: () => startPurchase });
Object.defineProperty(__hmExports, "cancelPurchase", { enumerable: true, get: () => cancelPurchase });
Object.defineProperty(__hmExports, "getPendingPurchase", { enumerable: true, get: () => getPendingPurchase });
Object.defineProperty(__hmExports, "resumePendingPurchases", { enumerable: true, get: () => resumePendingPurchases });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
