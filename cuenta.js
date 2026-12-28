/* Cuenta de jugador de Store Trelew: entrar con Google, guardar el avance y el premio del 10%. */
(() => {
  const JUEGOS = { pingo: 'Pingüinito al viento', reparto: 'Reparto en Trelew', carga: 'Cargá la camioneta', toninas: 'Dos toninas', kart: 'Gran Premio Patagonia' };
  const META = 4, TOTAL = Object.keys(JUEGOS).length;
  const WA = '5492804671833';
  const V = '10.12.2', CDN = `https://www.gstatic.com/firebasejs/${V}/`;
  const CFG = { apiKey: 'AIzaSyCxFaY3PkcPlxc4OHp4ZIF48oyc9aAbHFI', authDomain: 'store-trelew-juegos.firebaseapp.com', projectId: 'store-trelew-juegos', storageBucket: 'store-trelew-juegos.firebasestorage.app', messagingSenderId: '162186250573', appId: '1:162186250573:web:9e63ad5d13d4788514cf04' };
  const aqui = (location.pathname.match(/\/(pingo|reparto|carga|toninas|kart)\//) || [])[1];
  const ls = window.localStorage, set0 = Storage.prototype.setItem;
  const lee = k => { try { return JSON.parse(ls.getItem(k) || 'null') } catch { return null } };
  const nota = x => !x ? 0 : (x.fin ? 1e6 : 0) + (x.u || 0) * 1e3 + [...(x.best || []), ...(x.st || [])].reduce((a, b) => a + (+b || 0), 0);
  const terminados = () => Object.keys(JUEGOS).filter(k => lee(k)?.fin);

  let F = null, user = null, timer = 0, pend = {};

  /* ---------- interfaz ---------- */
  const css = document.createElement('style');
  css.textContent = `#cuenta{flex:none;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;max-width:min(520px,100%);margin-top:2px;font:600 14px/1.25 Nunito,system-ui,sans-serif}
#cuenta .ct{background:#0d2b3bcc;color:#fff;border-radius:14px;padding:7px 12px}
#cuenta button{font:inherit;font-weight:800;border:0;border-radius:999px;padding:9px 16px;cursor:pointer;background:#fff;color:#1d2433;display:inline-flex;gap:8px;align-items:center;box-shadow:0 3px 0 #0003}
#cuenta button.pr{background:#25d366;color:#0b2e17;animation:ctlat 1.4s ease-in-out infinite}
#cuenta button.ch{padding:6px 12px;background:#ffffffcc;font-weight:700}
@keyframes ctlat{50%{transform:scale(1.06)}}
@media (prefers-reduced-motion:reduce){#cuenta button.pr{animation:none}}
#premio{position:fixed;inset:0;z-index:99;display:flex;align-items:center;justify-content:center;background:#0009;padding:16px}
#premio[hidden]{display:none}
#premio>div{background:#fffaf0;color:#1d2433;border-radius:22px;max-width:380px;padding:22px;text-align:center;font:500 16px/1.4 Nunito,system-ui,sans-serif}
#premio h2{font:400 28px/1.1 "Titan One",Nunito,sans-serif;margin:0 0 8px;color:#8a3fb0}
#premio a,#premio button{display:block;margin:12px auto 0;border:0;border-radius:999px;padding:12px 18px;font:800 17px Nunito,system-ui,sans-serif;text-decoration:none;cursor:pointer}
#premio a{background:#25d366;color:#0b2e17}#premio button{background:#e9e2ea;color:#1d2433}
#premio small{display:block;margin-top:10px;color:#5a5262}`;
  document.head.appendChild(css);
  const G = '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
  const box = document.createElement('div'); box.id = 'cuenta'; box.setAttribute('aria-live', 'polite');
  const modal = document.createElement('div'); modal.id = 'premio'; modal.hidden = true; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-labelledby', 'premioT');
  const codigo = () => user ? user.uid.slice(0, 8).toUpperCase() : '';
  function abrirPremio() {
    const txt = `¡Hola! Llegué al final de ${META} juegos de Store Trelew y quiero mi 10% de descuento. Cuenta: ${user.email}. Código: ${codigo()}`;
    modal.innerHTML = `<div><h2 id="premioT">¡Ganaste un 10%!</h2><p>Llegaste al final de ${META} juegos de Store Trelew. Mandanos un WhatsApp y te pasamos tu cupón de descuento para la tienda.</p><p>Tu código: <b>${codigo()}</b></p><a href="https://wa.me/${WA}?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">Pedir mi cupón por WhatsApp</a><button type="button">Cerrar</button><small>Un cupón por persona.</small></div>`;
    modal.hidden = false; modal.querySelector('a').focus();
    modal.querySelector('button').onclick = () => { modal.hidden = true };
  }
  modal.onclick = e => { if (e.target === modal) modal.hidden = true };
  addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) { modal.hidden = true; e.stopPropagation() } }, true);

  function pinta() {
    const n = terminados().length;
    if (!user) {
      box.innerHTML = `<span class="ct">Llegá al final de ${META} de los ${TOTAL} juegos y ganá <b>10% de descuento</b> en la tienda (${Math.min(n, META)} de ${META})</span><button type="button" data-a="in">${G}Entrar con Google para guardar tu avance</button>`;
    } else if (n >= META) {
      box.innerHTML = `<button type="button" class="pr" data-a="premio">🎁 ¡Ganaste 10%! Pedí tu cupón</button><button type="button" class="ch" data-a="out">Salir (${user.displayName?.split(' ')[0] || user.email})</button>`;
    } else {
      box.innerHTML = `<span class="ct">Hola ${user.displayName?.split(' ')[0] || ''}: llevás <b>${n} de ${META}</b> juegos terminados. Al llegar al final de ${META} de los ${TOTAL} ganás 10% de descuento.</span><button type="button" class="ch" data-a="out">Salir</button>`;
    }
  }
  box.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
    const a = b.dataset.a;
    if (a == 'premio') return abrirPremio();
    if (a == 'out') { await carga(); F.signOut(F.auth); return }
    if (a == 'in') {
      b.disabled = true; b.lastChild.textContent = 'Abriendo Google…';
      try { await carga(); await F.signInWithPopup(F.auth, new F.GoogleAuthProvider()) }
      catch (err) {
        if (err?.code == 'auth/popup-blocked' || err?.code == 'auth/operation-not-supported-in-this-environment') { try { await F.signInWithRedirect(F.auth, new F.GoogleAuthProvider()); return } catch { } }
        if (err?.code != 'auth/popup-closed-by-user' && err?.code != 'auth/cancelled-popup-request') aviso('No se pudo entrar. Probá de nuevo o abrí el juego en Chrome.');
        pinta();
      }
    }
  };
  function aviso(t) { const s = document.createElement('span'); s.className = 'ct'; s.textContent = t; box.appendChild(s); setTimeout(() => s.remove(), 6000) }

  /* ---------- guardado ---------- */
  Storage.prototype.setItem = function (k, v) {
    set0.call(this, k, v);
    if (this === ls && k in JUEGOS) { pinta(); if (user) { pend[k] = v; clearTimeout(timer); timer = setTimeout(sube, 2500) } }
  };
  async function sube() {
    if (!user || !Object.keys(pend).length) return;
    const juegos = {}, fin = {};
    for (const k of Object.keys(JUEGOS)) { const v = ls.getItem(k); if (v) juegos[k] = v; if (lee(k)?.fin) fin[k] = true }
    pend = {};
    try { await F.setDoc(F.doc(F.db, 'jugadores', user.uid), { nombre: user.displayName || '', email: user.email || '', juegos, fin, act: F.serverTimestamp() }, { merge: true }) } catch (e) { console.warn('cuenta', e) }
  }
  addEventListener('visibilitychange', () => { if (document.visibilityState == 'hidden') { clearTimeout(timer); sube() } });

  async function alEntrar(u) {
    user = u; pinta(); if (!u) return;
    try {
      const ref = F.doc(F.db, 'jugadores', u.uid), s = await F.getDoc(ref), rem = s.exists() ? s.data().juegos || {} : {};
      let recarga = false;
      for (const k of Object.keys(JUEGOS)) {
        let r = null; try { r = JSON.parse(rem[k] || 'null') } catch { }
        if (r && nota(r) > nota(lee(k))) { set0.call(ls, k, rem[k]); if (k == aqui) recarga = true }
      }
      if (!s.exists()) await F.setDoc(ref, { nombre: u.displayName || '', email: u.email || '', creado: F.serverTimestamp() }, { merge: true });
      pend.x = 1; await sube();
      if (recarga) location.reload(); else pinta();
    } catch (e) { console.warn('cuenta', e) }
  }

  let cargando = null;
  function carga() {
    return cargando ||= (async () => {
      const [app, auth, fs] = await Promise.all([import(CDN + 'firebase-app.js'), import(CDN + 'firebase-auth.js'), import(CDN + 'firebase-firestore.js')]);
      const a = app.initializeApp(CFG);
      F = { ...auth, ...fs, auth: auth.getAuth(a), db: fs.getFirestore(a) };
      F.auth.languageCode = 'es';
      F.onAuthStateChanged(F.auth, alEntrar);
      try { await F.getRedirectResult(F.auth) } catch { }
    })();
  }

  function monta() {
    const m = document.getElementById('menu'); if (!m) return;
    const ph=document.getElementById('cuentaAqui'),b0=m.querySelector('button');ph?ph.replaceWith(box):b0&&b0.parentElement===m?b0.after(box):m.appendChild(box); document.body.appendChild(modal); pinta();
    carga().catch(e => console.warn('cuenta', e));
  }
  document.readyState == 'loading' ? addEventListener('DOMContentLoaded', monta) : monta();
  window.cuentaST = { pinta, get user() { return user } };
  if (location.hostname == 'localhost') window.cuentaST.prueba = u => { user = u; pinta() };
})();
