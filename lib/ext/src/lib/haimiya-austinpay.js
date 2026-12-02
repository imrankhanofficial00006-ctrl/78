// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const axios = __hmDef(require("axios"));
const config = __hmDef(require("../../config.e8.js"));

const BASE_URL = config.austinpay?.baseUrl || "https://austinstore.id";
const API_KEY = config.austinpay?.apiKey || "";

function client() {
  return axios.create({
    baseURL: BASE_URL,
    timeout: 15000,
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": API_KEY,
    },
    // bug fix: sama seperti kasus Dongtube — mat biarkan axios langsung
    // throw generic "Request nakaam with status code 4xx" baghair paigham asli
    // se AustinPay (biasanya maujood hai field "paigham" jo menjelaskan sebabnya,
    // mis. amount di luar limit, IP abhi nahi di-whitelist, dll).
    validateStatus: () => true,
  });
}

function extractErrorMessage(status, data, fallback) {
  if (data && typeof data === "object") {
    if (data.message) return `${data.message} (HTTP ${status})`;
    if (data.error) return `${data.error} (HTTP ${status})`;
  }
  if (typeof data === "string" && data.trim()) {
    return `${data.trim().slice(0, 200)} (HTTP ${status})`;
  }
  return `${fallback} (HTTP ${status})`;
}

/** Info akun + saldo wallet AustinPay. */
async function getAccount() {
  if (!API_KEY) throw new Error("austinpay.apiKey abhi nahi diisi di config.js");
  const { status, data } = await client().get("/api/account");
  if (status !== 200 || !data?.success) {
    throw new Error(extractErrorMessage(status, data, "Gagal mengambil info akun AustinPay"));
  }
  return data.user;
}

async function getBalance() {
  const user = await getAccount();
  return user?.wallet?.balance ?? null;
}

/**
 * Bikin QRIS deposit baru.
 * bug fix: path sebelumnya "/api/v1/deposit/create" — endpoint yang benar
 * tidak pakai "/v1/" (lihat dokumentasi austinstore.id/api-docs).
 * @param {number} amount - nominal sebelum fee
 * @returns {Promise<{transactionId:string, amount:number, fee:number, qrString:string, qrImage:string, expiredAt:string, status:string}>}
 */
async function createDeposit(amount) {
  if (!API_KEY) throw new Error("austinpay.apiKey abhi nahi diisi di config.js");

  const { status, data } = await client().post("/api/deposit/create", { amount });

  if (status !== 200 || !data?.success || !data?.deposit) {
    throw new Error(extractErrorMessage(status, data, "Gagal membuat QRIS deposit AustinPay"));
  }

  const d = data.deposit;
  return {
    transactionId: d.transaction_id,
    // "amount" di response AustinPay ho chuka termasuk fee + unique_code —
    // itulah nominal pas jo zaroori hai dibayar via QR (dekhein note di docs).
    amount: d.amount,
    fee: d.fee,
    uniqueCode: d.unique_code,
    qrString: d.qr_string,
    qrImage: d.qr_image, // ho chuka berupa data URL base64 langsung se AustinPay
    expiredAt: d.expired_at,
    status: d.status,
  };
}

/**
 * Cek status deposit. Interval polling minimal 5 detik (dibatasi oleh gateway).
 * bug fix: path sebelumnya "/api/v1/deposit/check/:id" — endpoint yang benar
 * tidak pakai "/v1/".
 * @param {string} transactionId
 * @returns {Promise<{status:'paid'|'pending'|'expired', message:string}>}
 */
async function checkDeposit(transactionId) {
  if (!API_KEY) throw new Error("austinpay.apiKey abhi nahi diisi di config.js");

  const { status: httpStatus, data } = await client().get(
    `/api/deposit/check/${transactionId}`,
  );

  if (httpStatus !== 200 || !data?.success) {
    throw new Error(extractErrorMessage(httpStatus, data, "Gagal cek status deposit AustinPay"));
  }
  return { status: data.status, message: data.message };
}

/** Batalkan deposit yang masih pending. */
async function cancelDeposit(transactionId) {
  if (!API_KEY) throw new Error("austinpay.apiKey abhi nahi diisi di config.js");

  const { status: httpStatus, data } = await client().post(
    `/api/deposit/cancel/${transactionId}`,
  );

  if (httpStatus !== 200 || !data?.success) {
    throw new Error(extractErrorMessage(httpStatus, data, "Gagal membatalkan deposit AustinPay"));
  }
  return data;
}

Object.defineProperty(__hmExports, "getAccount", { enumerable: true, get: () => getAccount });
Object.defineProperty(__hmExports, "getBalance", { enumerable: true, get: () => getBalance });
Object.defineProperty(__hmExports, "createDeposit", { enumerable: true, get: () => createDeposit });
Object.defineProperty(__hmExports, "checkDeposit", { enumerable: true, get: () => checkDeposit });
Object.defineProperty(__hmExports, "cancelDeposit", { enumerable: true, get: () => cancelDeposit });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
