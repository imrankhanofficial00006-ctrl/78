// cr: Abdul MD
// lib/railway-server.js — Merged Unified Web Pairing Portal (Main Bot + User Bots, Official Random Code & QR)
'use strict'

const http = require('http')
const referral = require('./referral.js')
const subbot = require('./subbot.js')
const forcejoin = require('./forcejoin.js')

let started = false

function readBody(req) {
  return new Promise((resolve) => {
    let data = ''
    req.on('data', (c) => { data += c; if (data.length > 10000) req.destroy() })
    req.on('end', () => {
      try { resolve(JSON.parse(data || '{}')) } catch { resolve({}) }
    })
  })
}

function startRailwayServer() {
  if (started) return
  started = true
  const port = parseInt(process.env.PORT || '3000', 10)

  const server = http.createServer(async (req, res) => {
    const urlObj = new URL(req.url, `http://localhost:${port}`)
    const pathname = urlObj.pathname

    if (pathname === '/health' || pathname === '/api/health') {
      const fj = forcejoin.getData()
      res.writeHead(200, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({
        status: 'ok',
        bot: global.botname || 'Abdul MD',
        mainBot: (global.__mainPairState || {}).status || 'starting',
        uptime: Math.floor(process.uptime()),
        activeSubBots: subbot.activeCount(),
        channels: fj.channels.length,
        groups: fj.groups.length
      }))
    }

    // Unified live status polling for BOTH main bot & user bots
    if (pathname === '/api/status') {
      const target = String(urlObj.searchParams.get('target') || 'sub').toLowerCase()
      if (target === 'main') {
        const ms = global.__mainPairState || { status: 'starting' }
        res.writeHead(200, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({
          status: ms.status,
          phone: ms.phone || null,
          pairingCode: ms.code || null,
          qrDataUrl: ms.qrDataUrl || null
        }))
      }
      const phone = String(urlObj.searchParams.get('phone') || '').replace(/\D/g, '')
      const st = subbot.getStatus(`${phone}@s.whatsapp.net`)
      res.writeHead(200, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify(st))
    }

    if (pathname === '/api/main-status') {
      res.writeHead(200, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify(global.__mainPairState || { status: 'starting' }))
    }

    // MERGED PAIR ENDPOINT:
    // - If Main Bot is NOT connected yet OR user explicitly chooses target='main' -> pairs Main Bot directly via Web!
    // - Once Main Bot is connected -> additional numbers pair as Full-Power Multi-Device Bots (all 7,100+ commands work!)
    if (pathname === '/api/pair' && req.method === 'POST') {
      const body = await readBody(req)
      const mode = body.mode === 'qr' ? 'qr' : 'code'
      const phone = String(body.phone || '').replace(/\D/g, '')
      const refCode = String(body.refCode || '').trim().toUpperCase()
      const mainState = global.__mainPairState || {}
      const pairAsMain = body.target === 'main' || mainState.status !== 'connected'

      if (mode === 'code' && (phone.length < 10 || phone.length > 15)) {
        res.writeHead(400, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: false, error: 'Sahi WhatsApp number daalein (e.g. 923001234567)' }))
      }

      if (pairAsMain && typeof global.__pairMainViaWeb === 'function') {
        try {
          const result = await global.__pairMainViaWeb(phone, mode)
          res.writeHead(result.ok ? 200 : 400, { 'Content-Type': 'application/json' })
          return res.end(JSON.stringify(result))
        } catch (e) {
          res.writeHead(500, { 'Content-Type': 'application/json' })
          return res.end(JSON.stringify({ ok: false, error: e.message || 'Main Bot pairing failed' }))
        }
      }

      const userJid = `${phone || ('qr_' + Date.now())}@s.whatsapp.net`
      if (refCode && phone) referral.redeem(userJid, refCode)
      try {
        const result = await subbot.startConnect(userJid, phone, global.sock, { mode })
        res.writeHead(result.ok ? 200 : 400, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify(result))
      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: false, error: e.message || 'Pairing failed' }))
      }
    }

    // Serve the same Merged Unified Pairing Portal on both / and /main
    const botname = global.botname || 'Abdul MD'
    const upMin = Math.floor(process.uptime() / 60)
    const c = referral.cfg()
    const fj = forcejoin.getData()
    const mainConnected = (global.__mainPairState || {}).status === 'connected'
    const top = referral.leaderboard(5)
    const topHtml = top.length
      ? top.map((u, i) => `<div class="lb-row"><span>#${i + 1} +${u.id.split('@')[0].slice(0, 6)}****</span><b>${u.valid} valid</b></div>`).join('')
      : '<div class="sub">Abhi koi valid referral nahi hua</div>'

    const html = `<!DOCTYPE html><html lang="ur"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${botname} — Unified Pairing Portal</title><style>
    *{box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;}
    body{margin:0;min-height:100vh;background:radial-gradient(circle at top,#0f1b3d,#060b18);color:#e6f1ff;display:flex;align-items:center;justify-content:center;padding:18px;}
    .card{max-width:440px;width:100%;background:rgba(15,25,55,0.88);border:1px solid rgba(56,189,248,0.35);border-radius:22px;padding:24px;box-shadow:0 18px 45px rgba(0,0,0,0.65);backdrop-filter:blur(12px);}
    .top{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;}
    .title{font-size:22px;font-weight:900;color:#f8fafc;}
    .badge{padding:4px 12px;border-radius:99px;font-size:11px;font-weight:700;background:${mainConnected ? 'rgba(16,185,129,0.16)' : 'rgba(250,204,21,0.16)'};color:${mainConnected ? '#34d399' : '#facc15'};border:1px solid ${mainConnected ? 'rgba(16,185,129,0.4)' : 'rgba(250,204,21,0.4)'};}
    .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px;}
    .box{background:rgba(6,11,24,0.75);border:1px solid rgba(56,189,248,0.22);border-radius:12px;padding:10px;text-align:center;}
    .box small{display:block;font-size:10px;color:#94a3b8;} .box b{font-size:15px;color:#38bdf8;}
    .tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;}
    .tab{padding:10px;border-radius:11px;border:1px solid rgba(56,189,248,0.3);background:rgba(6,11,24,0.7);color:#94a3b8;font-weight:700;font-size:13px;cursor:pointer;}
    .tab.active{background:linear-gradient(135deg,#0284c7,#2563eb);color:#fff;border-color:transparent;}
    label{display:block;font-size:11px;color:#94a3b8;margin:10px 0 4px;font-weight:600;}
    input{width:100%;padding:11px 12px;border-radius:11px;border:1px solid rgba(56,189,248,0.3);background:#070d20;color:#fff;font-size:14px;outline:none;}
    .chk{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:12px;color:#cbd5e1;cursor:pointer;}
    .chk input{width:auto;margin:0;}
    .btn{width:100%;margin-top:14px;padding:12px;border:none;border-radius:12px;background:linear-gradient(135deg,#0284c7,#2563eb);color:#fff;font-weight:800;font-size:14px;cursor:pointer;}
    .out{margin-top:14px;padding:14px;border-radius:14px;background:#050814;border:1px dashed #38bdf8;text-align:center;display:none;}
    .out b{font-size:26px;letter-spacing:3px;color:#34d399;display:block;user-select:all;-webkit-user-select:all;}
    .out img{max-width:220px;border-radius:12px;background:#fff;padding:6px;margin:8px auto;display:none;}
    .lb{margin-top:16px;background:rgba(6,11,24,0.65);border-radius:14px;padding:12px;}
    .lb h4{margin:0 0 8px;font-size:12px;color:#7dd3fc;}
    .lb-row{display:flex;justify-content:space-between;font-size:12px;padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.06);}
    .sub{font-size:12px;color:#94a3b8;text-align:center;margin-top:8px;}
    </style></head><body><div class="card">
      <div class="top"><div class="title">✦ ${botname}</div><div class="badge">${mainConnected ? '● MAIN BOT ONLINE' : '🟡 PAIR MAIN BOT'}</div></div>
      <div class="grid">
        <div class="box"><small>⏱️ Uptime</small><b>${upMin}m</b></div>
        <div class="box"><small>🔗 Paired Bots</small><b>${(mainConnected ? 1 : 0) + subbot.activeCount()}</b></div>
        <div class="box"><small>📢 Channels</small><b>${fj.channels.length}</b></div>
      </div>
      <div class="tabs">
        <button class="tab active" id="t-code" onclick="setMode('code')">🔐 Link with Code</button>
        <button class="tab" id="t-qr" onclick="setMode('qr')">📱 Scan QR Code</button>
      </div>
      <label>WhatsApp Number (Country Code ke sath, baghair +)</label>
      <input id="ph" placeholder="923001234567">
      <label>Referral Code (Optional — e.g. ABDUL-1A2B3C)</label>
      <input id="rf" placeholder="ABDUL-XXXXXX">
      ${mainConnected ? '<label class="chk"><input type="checkbox" id="asMain"> 👑 Pair / Replace Main Bot (Owner)</label>' : '<div class="sub" style="color:#facc15;text-align:left;margin-top:8px;">👑 Main Bot abhi connected nahi hai — aap ka number seedha Main Bot ke taur par pair hoga!</div>'}
      <button class="btn" id="go" onclick="pair()">🔐 Official Pairing Code Hasil Karein</button>
      <div class="out" id="out">
        <div id="olbl" style="font-size:11px;color:#94a3b8;margin-bottom:4px;">AAP KA PAIRING CODE</div>
        <b id="code"></b>
        <img id="qrimg" alt="QR Code">
        <div class="sub" id="msg"></div>
      </div>
      <div class="lb"><h4>🏆 Top Valid Referrers (${c.minRefs} Valid = Premium)</h4>${topHtml}</div>
    </div><script>
    let mode='code', pollTimer=null;
    function setMode(m){
      mode=m;
      document.getElementById('t-code').className='tab'+(m==='code'?' active':'');
      document.getElementById('t-qr').className='tab'+(m==='qr'?' active':'');
      document.getElementById('go').textContent=m==='code'?'🔐 Official Pairing Code Hasil Karein':'📱 QR Code Banayein';
    }
    async function pollStatus(target, phone){
      clearTimeout(pollTimer);
      try{
        const r=await fetch('/api/status?target='+encodeURIComponent(target)+'&phone='+encodeURIComponent(phone));
        const s=await r.json();
        const m=document.getElementById('msg'), q=document.getElementById('qrimg'), c=document.getElementById('code');
        if(s.status==='connected'){
          c.textContent='✅ CONNECTED!'; c.style.display='block'; q.style.display='none';
          m.textContent='Mubarak ho! Full Abdul MD Bot active ho gaya hai — WhatsApp par .menu bhej kar test karein!';
          return;
        }
        if(s.status==='logging_in'){
          m.textContent='🔄 Logging in... 5-10 second intezar karein, auto-connect ho raha hai!';
        } else if(mode==='qr' && s.qrDataUrl){
          q.src=s.qrDataUrl; q.style.display='block';
        }
        if(s.status!=='idle') pollTimer=setTimeout(()=>pollStatus(target, phone),2500);
      }catch{}
    }
    async function pair(){
      clearTimeout(pollTimer);
      const b=document.getElementById('go'), o=document.getElementById('out'), c=document.getElementById('code'), q=document.getElementById('qrimg'), m=document.getElementById('msg'), l=document.getElementById('olbl');
      const phone=document.getElementById('ph').value.replace(/\\D/g,'');
      const asMainEl=document.getElementById('asMain');
      const target=(asMainEl && asMainEl.checked)?'main':undefined;
      b.disabled=true; b.textContent=mode==='code'?'⏳ Official pairing code ban raha hai...':'⏳ QR Code ban raha hai...';
      try{
        const r=await fetch('/api/pair',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode,phone,refCode:document.getElementById('rf').value,target})});
        const d=await r.json(); o.style.display='block'; c.style.display='none'; q.style.display='none';
        if(d.ok){
          const pollTarget=d.target||'sub';
          if(d.alreadyLinked){ c.textContent='✅ CONNECTED!'; c.style.display='block'; m.textContent='Bot pehle se connected hai — .menu bhej kar test karein!'; }
          else if(d.mode==='qr' && d.qrDataUrl){ l.textContent='WHATSAPP SE QR SCAN KAREIN'; q.src=d.qrDataUrl; q.style.display='block'; m.textContent='WhatsApp -> Linked Devices -> Link a Device se scan karein!'; pollStatus(pollTarget, phone); }
          else if(d.pairingCode){ l.textContent='OFFICIAL PAIRING CODE (TAP TO COPY)'; c.textContent=d.pairingCode.replace(/(.{4})(.{4})/,'$1-$2'); c.style.display='block'; m.textContent='WhatsApp -> Linked Devices -> Link with phone number mein ye code daalein!'; pollStatus(pollTarget, phone); }
        } else { l.textContent='ERROR'; c.textContent='❌'; c.style.display='block'; m.textContent=d.error||'Masla aa gaya'; }
      }catch(e){ o.style.display='block'; c.textContent='ERROR'; c.style.display='block'; m.textContent=e.message; }
      b.disabled=false; setMode(mode);
    }
    </script></body></html>`

    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(html)
  })

  server.listen(port, '0.0.0.0', () => {
    console.log(`[RAILWAY] Abdul MD Unified Web Pairing Portal live on port ${port}`)
  })
  server.on('error', (err) => console.log('[RAILWAY] Server warning:', err.message))
}

module.exports = { startRailwayServer }
