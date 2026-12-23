// RLR · Login de CapitalTorreon para cualquier página: <script src="https://login.capitaltorreon.com/login.js" defer></script>
// Un elemento <div data-login-ct></div> se llena solo. Dos formatos, según convenga:
//   chico  <div data-login-ct></div>          → sin sesión un botón enmarcado «Login»; con sesión solo la foto (para encabezados y barras)
//   ancho  <div data-login-ct="ancho"></div>  → sin sesión un botón «Login» a todo lo ancho; con sesión la ficha con foto y nombre (para puertas y portadas)
//   data-texto="…" en el div cambia el texto del botón ancho (por omisión «Login»).
// No hay registro: «Login» lleva a entrar con Google y regresa. Al tocar la foto sale solo quién eres, tus datos y «Salir».
// LoginCT.entrar()  → va a entrar y vuelve a esta misma página con la sesión (si ya entró en otro servicio, ni pulsa Google)
// LoginCT.quien()   → { email, name, picture, sub, exp } si hay sesión vigente, o null
// LoginCT.pase()    → el pase firmado, para mandarlo a tu servidor (que lo verifica con verificar.js)
// LoginCT.salir()   → cierra la sesión aquí y en la casa, y vuelve a esta página
// LoginCT.montar(el, 'ancho'?) → pinta el botón o la ficha en cualquier elemento; LoginCT.al(fn) avisa cuando cambia la sesión
// window.LoginCTYo = () => ({ sub, name, picture, email? }) → (opcional) si tu servicio tiene su propia sesión, dice de quién es:
//   la foto se ve aunque aquí ya no haya pase, y manda la copia de la foto que tenga tu servicio
// Todo funciona sin entrar; entrar solo agrega lo que cada servicio decida guardar.
(function () {
  const LLAVE = 'ct_sesion', EMISOR = 'https://login.capitaltorreon.com', oyentes = [];
  const lee = () => { try { return localStorage.getItem(LLAVE) || ''; } catch { return ''; } };
  const cuerpo = (p) => { try { const c = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(p.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')), (ch) => ch.charCodeAt(0)))); return c.exp > Date.now() / 1000 && c.aud === location.hostname ? c : null; } catch { return null; } };      // el pase viene en UTF-8: los acentos llegan bien
  const limpiar = () => history.replaceState(null, '', location.pathname + location.search);
  let recien = false;
  const tomar = () => {
    const m = location.hash.match(/sesion=([\w-]+\.[\w-]+\.[\w-]+)/);
    if (m) { try { localStorage.setItem(LLAVE, m[1]); } catch {} limpiar(); recien = true; }
    else if (/salio=1/.test(location.hash)) { try { localStorage.removeItem(LLAVE); } catch {} limpiar(); }
  };
  const aqui = () => location.href.split('#')[0]; const aqui2 = aqui;
  const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const G = '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.3l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.5-.8-3-.8-4.6s.3-3.1.8-4.6l-7.9-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.3 0 11.7-2.1 15.6-5.7l-7.7-6c-2.1 1.4-4.8 2.3-7.9 2.3-6.3 0-11.6-4.1-13.5-9.9l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>';
  const estilo = () => { if (document.getElementById('login-ct-css')) return; const s = document.createElement('style'); s.id = 'login-ct-css'; s.textContent = '.login-ct{display:inline-flex;align-items:center;gap:8px;font:600 14px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}.login-ct button{display:inline-flex;align-items:center;gap:8px;background:#fff;color:#1f1f1f;border:1px solid #747775;border-radius:99px;padding:9px 14px;font:inherit;cursor:pointer}.login-ct button:hover{background:#f3f3f3}.login-ct img,.login-ct-menu .yo img{width:28px;height:28px;border-radius:50%;display:block;object-fit:cover;object-position:50% 50%;opacity:1;filter:none;background:#e9eaee}.login-ct .n{max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.login-ct .g{width:40px;height:40px;padding:0;justify-content:center;border-radius:50%;box-shadow:0 2px 10px #0004}.login-ct .g svg{width:20px;height:20px}.login-ct .lg{height:40px;padding:0 17px;background:#17181a;color:#f4f4f5;border:1.5px solid #6b6e76;border-radius:12px;font-weight:700;font-size:14px;letter-spacing:.01em;box-shadow:0 2px 10px #0004}.login-ct .lg:hover{background:#222428;border-color:#f4f4f5}.login-ct-menu .yo{display:flex;align-items:center;gap:14px;padding:14px 12px 16px}.login-ct-menu .yo img,.login-ct-menu .yo .ini{width:60px;height:60px;border-radius:50%;flex:none;font-size:24px;box-shadow:0 0 0 2px #fff,0 6px 18px #0008}.login-ct-menu .yo b{font-size:16px;margin-bottom:2px}.login-ct-menu .yo .ini{background:#fff;color:#111;font-style:normal;display:grid;place-items:center;font-weight:800}.login-ct-menu .yo span{min-width:0}.login-ct-menu .yo b{display:block;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.login-ct-menu .yo small{display:block;color:#9a9ca3;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.login-ct-menu .datos{display:block;padding:10px 12px;border-top:1px solid #2a2c30;color:#c9cbd1;text-decoration:none;font-size:13px}.login-ct-menu .datos:hover{background:#24262b}.login-ct-menu .salir{margin-top:0}.login-ct .foto{position:relative;width:42px;height:42px;padding:0;justify-content:center;border:0;border-radius:50%;background:#fff;color:#111;overflow:visible;box-shadow:0 0 0 2px #fff,0 6px 16px #0007,0 1px 3px #0005;transition:transform .18s cubic-bezier(.2,.8,.2,1),box-shadow .18s ease}.login-ct .foto img,.login-ct .foto .ini{width:100%;height:100%;font-size:18px}.login-ct .foto:hover{background:#fff;transform:scale(1.06)}.login-ct .foto:active{transform:scale(.95)}.login-ct .foto[aria-expanded=true]{box-shadow:0 0 0 2px #fff,0 0 0 5px #ffffff38,0 8px 20px #0008}.login-ct .foto:focus-visible{outline:2px solid #fff;outline-offset:4px}.login-ct .ini{width:28px;height:28px;border-radius:50%;background:#fff;color:#111;font-style:normal;display:grid;place-items:center;font-weight:800}.login-ct .v{font-style:normal;opacity:.6;font-size:11px}.login-ct.ancho{display:flex;width:100%}.login-ct.ancho button{width:100%;justify-content:center;border-radius:14px;padding:12px 16px;font-size:15px;font-weight:700;box-shadow:0 2px 10px #0004;min-height:48px}.login-ct.ancho .ga svg{width:20px;height:20px;flex:none}.login-ct.ancho .ficha{justify-content:flex-start;background:#17181a;color:#f4f4f5;border-color:#3a3c42}.login-ct.ancho .ficha:hover{background:#222428}.login-ct.ancho .ficha img,.login-ct.ancho .ficha .ini{width:36px;height:36px;flex:none;box-shadow:0 0 0 2px #fff,0 3px 10px #0006}.login-ct.ancho .n{max-width:none;flex:1;text-align:left}.login-ct.ancho .v{opacity:.7;font-size:12px}.login-ct-menu{position:absolute;z-index:2147483000;background:#17181a;color:#f4f4f5;border:1px solid #2a2c30;border-radius:16px;box-shadow:0 18px 50px #000a;padding:6px;font:14px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;will-change:transform,opacity}.login-ct-menu.sale{pointer-events:none}.login-ct-menu .cab{padding:8px 12px 6px;color:#9a9ca3;font-size:12px}.login-ct-menu .it{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:11px;color:inherit;text-decoration:none}.login-ct-menu .it:hover{background:#24262b}.login-ct-menu .it.aqui{background:#1f2126}.login-ct-menu .it i{font-style:normal;font-size:22px;width:30px;text-align:center}.login-ct-menu .it span{flex:1;min-width:0}.login-ct-menu .it b{display:block;font-weight:700}.login-ct-menu .it small{display:block;color:#9a9ca3;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.login-ct-menu .q{background:transparent;border:0;color:#6b6e76;font-size:14px;padding:6px;border-radius:8px;cursor:pointer;opacity:0;transition:opacity .15s}.login-ct-menu .it:hover .q{opacity:1}@media(pointer:coarse){.login-ct-menu .q{opacity:.6}}.login-ct-menu .q:hover{background:#2c2e34;color:#ff8a80}.login-ct-menu .r{display:block;width:100%;background:transparent;border:0;color:#9a9ca3;font:inherit;font-size:12px;padding:8px 12px;text-align:left;cursor:pointer}.login-ct-menu .salir{display:block;width:100%;margin-top:4px;background:transparent;border:0;border-top:1px solid #2a2c30;color:#f4f4f5;font:inherit;font-weight:700;padding:11px 12px 8px;text-align:left;cursor:pointer;border-radius:0 0 12px 12px}.login-ct-menu .salir:hover{background:#24262b}.login-ct-menu .nuevo{font-size:10px;font-weight:800;letter-spacing:.04em;color:#111;background:#ffd23f;border-radius:99px;padding:2px 6px;margin-left:6px;vertical-align:middle}.login-ct-menu .cuenta{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:11px;color:inherit;text-decoration:none;border-top:1px solid #2a2c30;margin-top:4px}.login-ct-menu .cuenta:hover{background:#24262b}.login-ct-menu .cuenta i{font-style:normal;font-size:20px;width:30px;text-align:center}.login-ct-menu .cuenta small{display:block;color:#9a9ca3;font-size:12px}'; document.head.appendChild(s); };
  // La foto es la que la persona puso en Google, tal cual: sin filtro, recortada al centro en círculo. Google la manda
  // chica (96 px); se pide a 192 para que se vea nítida en pantallas de teléfono. Si no carga, queda la inicial.
  const fotoGrande = (u) => String(u || '').replace(/=s\d+(-[a-z0-9]+)*$/i, '=s192-c');
  const inicialDe = (q) => esc((((q.name || '').split(' ').find((w) => w && !/^(ing|lic|dr|dra|mtro|mtra|arq|sr|sra|don|doña)\.?$/i.test(w)) || q.email || '?')[0]).toUpperCase());
  const fotoDe = (q) => q.picture ? `<img src="${esc(fotoGrande(q.picture))}" data-chica="${esc(q.picture)}" data-ini="${inicialDe(q)}" alt="" referrerpolicy="no-referrer" decoding="async" draggable="false">` : '<i class="ini">' + inicialDe(q) + '</i>';
  const cuidarFotos = (raiz) => raiz.querySelectorAll('img[data-ini]').forEach((im) => im.addEventListener('error', () => {
    if (im.dataset.chica && im.src !== im.dataset.chica) { const c = im.dataset.chica; im.dataset.chica = ''; im.src = c; return; }   // primero la original de Google; si tampoco, la inicial
    const i = document.createElement('i'); i.className = 'ini'; i.textContent = im.dataset.ini; im.replaceWith(i);
  }));
  let menuP = null, anclaP = null;
  const quieto = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('ct-quieto'); } catch { return false; } };
  const CHICO = { opacity: 0, transform: 'scale(.18)' }, ENTERO = { opacity: 1, transform: 'scale(1)' };
  // Al cerrar, el menú regresa a la foto de la que salió (se encoge hacia ella) y luego se quita.
  const cerrarMenu = () => {
    document.removeEventListener('pointerdown', fueraMenu, true); document.removeEventListener('keydown', escMenu, true); removeEventListener('scroll', cerrarMenu); removeEventListener('resize', cerrarMenu);
    if (anclaP) { anclaP.setAttribute('aria-expanded', 'false'); anclaP = null; }
    const m = menuP; menuP = null; if (!m) return;
    m.classList.add('sale');
    const quitar = () => m.remove();
    if (quieto() || !m.animate) return quitar();
    try { const a = m.animate([ENTERO, CHICO], { duration: 200, easing: 'cubic-bezier(.4,0,.8,.3)', fill: 'forwards' }); a.onfinish = quitar; a.oncancel = quitar; setTimeout(quitar, 400); } catch { quitar(); }
  };
  const fueraMenu = (e) => { if (menuP && !menuP.contains(e.target) && !e.target.closest('[data-ct="foto"]')) cerrarMenu(); };
  const escMenu = (e) => { if (e.key === 'Escape') cerrarMenu(); };
  // El menú de la foto: quién eres, tus datos y «Salir». Nada más: cada servicio se usa solo, sin enseñar los demás.
  const abrirMenu = (ancla) => {
    if (menuP) return cerrarMenu();
    const q = LoginCT.quien(); if (!q) return;
    menuP = document.createElement('div'); menuP.className = 'login-ct-menu'; menuP.setAttribute('role', 'menu'); document.body.appendChild(menuP);
    anclaP = ancla; ancla.setAttribute('aria-expanded', 'true');
    menuP.innerHTML = `<div class="yo">${fotoDe(q)}<span><b>${esc(q.name || q.email)}</b>${q.email ? `<small>${esc(q.email)}</small>` : ''}</span></div><a class="datos" href="${EMISOR}/cuenta?volver=${encodeURIComponent(aqui2())}">Mis datos</a><button type="button" class="salir" data-ct="salir">Salir</button>`;
    menuP.querySelector('[data-ct="salir"]').addEventListener('click', () => LoginCT.salir());
    const r = ancla.getBoundingClientRect(), w = Math.min(280, innerWidth - 16); menuP.style.width = w + 'px';
    const izq = Math.round(Math.max(8, Math.min(innerWidth - w - 8, r.right - w)));
    menuP.style.top = Math.round(r.bottom + 10 + scrollY) + 'px'; menuP.style.left = izq + scrollX + 'px';
    cuidarFotos(menuP);
    // Sale de la foto: crece desde el centro de la foto hasta su tamaño, con un rebote muy leve
    menuP.style.transformOrigin = Math.round(r.left + r.width / 2 - izq) + 'px ' + Math.round(-(10 + r.height / 2)) + 'px';
    if (!quieto() && menuP.animate) { try { menuP.animate([CHICO, ENTERO], { duration: 300, easing: 'cubic-bezier(.2,.9,.25,1.12)' }); } catch {} }
    document.addEventListener('pointerdown', fueraMenu, true); document.addEventListener('keydown', escMenu, true);
    addEventListener('scroll', cerrarMenu, { passive: true, once: true }); addEventListener('resize', cerrarMenu, { once: true });
  };
  const montar = (el, modo) => {
    if (!el) return; estilo(); el.classList.add('login-ct'); const q = LoginCT.quien();
    const ancho = modo === 'ancho' || /^(ancho|boton|botón)$/i.test(el.getAttribute('data-login-ct') || ''); el.classList.toggle('ancho', ancho);
    const foto = q ? fotoDe(q) : '';
    if (ancho) {
      // Formato ancho (puertas y portadas): botón «Login» a todo lo ancho, o la ficha con foto y nombre que abre su menú.
      const texto = el.getAttribute('data-texto') || 'Login';
      el.innerHTML = q ? `<button type="button" class="ficha" data-ct="foto" title="${esc(q.email)}" aria-haspopup="menu">${foto}<span class="n">${esc(q.name || q.email)}</span><i class="v">▾</i></button>` : `<button type="button" class="ga" data-ct="entrar" aria-label="${esc(texto)}">${G}<span>${esc(texto)}</span></button>`;
    } else {
      // Formato chico (encabezados y barras): sin sesión, un botón enmarcado «Login»; con sesión, la foto de la persona (o su inicial).
      el.innerHTML = q ? `<button type="button" class="foto" data-ct="foto" title="${esc(q.name || q.email)}" aria-label="${esc(q.name || q.email)}: tu cuenta" aria-haspopup="menu" aria-expanded="false">${foto}</button>` : `<button type="button" class="lg" data-ct="entrar" title="Login con tu cuenta de Google" aria-label="Login">Login</button>`;
    }
    cuidarFotos(el);
    el.querySelector('[data-ct="entrar"]')?.addEventListener('click', () => LoginCT.entrar());
    el.querySelector('[data-ct="foto"]')?.addEventListener('click', (e) => abrirMenu(e.currentTarget));
  };
  const montarTodos = () => document.querySelectorAll('[data-login-ct]').forEach(montar);
  tomar();
  window.LoginCT = {
    entrar(elegir) { location.href = EMISOR + '/?volver=' + encodeURIComponent(aqui()) + (elegir ? '&elegir=1' : ''); },
    pase() { const p = lee(); return p && cuerpo(p) ? p : ''; },
    quien() {
      const c = cuerpo(lee()); let y = null; try { y = (window.LoginCTYo && window.LoginCTYo()) || null; } catch {}
      if (y && !y.sub) y = null;
      if (c) return { sub: c.sub, email: c.email, name: c.name, picture: (y && y.sub === c.sub && y.picture) || c.picture, exp: c.exp };
      return y ? { sub: y.sub, email: y.email || '', name: y.name || '', picture: y.picture || '', exp: 0 } : null;
    },
    salir() { try { localStorage.removeItem(LLAVE); } catch {} location.href = EMISOR + '/salir?volver=' + encodeURIComponent(aqui()); },
    montar, al(fn) { oyentes.push(fn); if (recien) fn(LoginCT.quien()); }, menu: abrirMenu,
    recien: () => recien,
  };
  // ── Preferencias que viajan con la cuenta. Cada servicio declara qué claves de localStorage son personalización
  //    (<script src=".../login.js" data-prefs="clave1,clave2">). Desde ese momento: lo que la persona cambie se sube a su
  //    cuenta; al entrar en otro equipo (o con otra cuenta) se aplica lo suyo; al cambiar de cuenta cambian todas las
  //    preferencias; al salir, el equipo vuelve a los valores de fábrica. Gana siempre el cambio más reciente.
  const PREF_CLAVES = ((document.currentScript && document.currentScript.dataset.prefs) || '').split(',').map((x) => x.trim()).filter(Boolean);
  const P_SUB = 'ct_prefs_sub', P_T = 'ct_prefs_t';
  const marcas = () => { try { return JSON.parse(localStorage.getItem(P_T) || '{}'); } catch { return {}; } };
  const marcar = (k, t) => { const m = marcas(); m[k] = t; try { localStorage.setItem(P_T, JSON.stringify(m)); } catch {} };
  let subirT = 0, enVivo = null, aplicando = false;
  const subir = async () => { const pase = LoginCT.pase(); if (!pase || !PREF_CLAVES.length) return; const m = marcas(), set = {}, borrar = []; for (const k of PREF_CLAVES) { const v = localStorage.getItem(k); if (v === null) { if (m[k]) borrar.push(k); } else set[k] = { v, t: m[k] || 1 }; } try { await fetch(EMISOR + '/api/prefs', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pase, set, borrar }) }); } catch {} };
  const programar = () => { clearTimeout(subirT); subirT = setTimeout(subir, 900); };
  if (PREF_CLAVES.length && typeof Storage !== 'undefined') {
    const si = Storage.prototype.setItem, ri = Storage.prototype.removeItem;
    Storage.prototype.setItem = function (k, v) { si.call(this, k, v); if (this === localStorage && !aplicando && PREF_CLAVES.includes(k)) { marcar(k, Date.now()); programar(); } };
    Storage.prototype.removeItem = function (k) { ri.call(this, k); if (this === localStorage && !aplicando && PREF_CLAVES.includes(k)) { marcar(k, Date.now()); programar(); } };
  }
  const sincronizar = async () => {
    const q = LoginCT.quien(), pase = LoginCT.pase(); if (!q || !pase || !PREF_CLAVES.length) return;
    let antes = ''; try { antes = localStorage.getItem(P_SUB) || ''; } catch {}
    let nube, casaNube; try { const rr = await (await fetch(EMISOR + '/api/prefs', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pase, casa: casaPendiente() }) })).json(); nube = rr.prefs || {}; casaNube = rr.casa || {}; } catch { return; }
    aplicarCasa(casaNube, true);
    const cambioCuenta = antes && antes !== q.sub, m = marcas(), cambios = {}, set = {};
    aplicando = true;
    for (const k of PREF_CLAVES) {
      const local = localStorage.getItem(k), tl = local === null ? 0 : (m[k] || 1), n = nube[k];
      if (cambioCuenta) { if (n) { if (local !== n.v) { localStorage.setItem(k, n.v); cambios[k] = n.v; } } else if (local !== null) { localStorage.removeItem(k); cambios[k] = null; } }
      else if (n && n.t >= tl) { if (local !== n.v) { localStorage.setItem(k, n.v); cambios[k] = n.v; } }
      else if (local !== null) set[k] = { v: local, t: tl };
    }
    aplicando = false;
    try { localStorage.setItem(P_SUB, q.sub); localStorage.setItem(P_T, JSON.stringify(cambioCuenta ? {} : m)); } catch {}
    if (Object.keys(set).length) { try { await fetch(EMISOR + '/api/prefs', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pase, set }) }); } catch {} }
    if (Object.keys(cambios).length) { if (enVivo) enVivo(cambios); else if (!sessionStorage.getItem('ct_prefs_recarga')) { try { sessionStorage.setItem('ct_prefs_recarga', '1'); } catch {} location.reload(); } }
    else { try { sessionStorage.removeItem('ct_prefs_recarga'); } catch {} }
  };
  const limpiarPrefs = () => { aplicando = true; try { for (const k of PREF_CLAVES) localStorage.removeItem(k); localStorage.removeItem(P_SUB); localStorage.removeItem(P_T); } catch {} aplicando = false; };
  LoginCT.alPrefs = (fn) => { enVivo = fn; };
  LoginCT.prefs = () => Object.fromEntries(PREF_CLAVES.map((k) => [k, localStorage.getItem(k)]));
  const salirBase = LoginCT.salir; LoginCT.salir = () => { limpiarPrefs(); salirBase(); };
  // ── Superpoderes de la casa: ajustes que aplican en TODOS los servicios (texto grande, contraste, menos movimiento,
  //    silencio, modo noche). Viven en la cuenta (apartado «casa»); aquí se guardan en localStorage (ct_casa) y se ponen
  //    como clases en <html>: .ct-texto-grande .ct-contraste .ct-quieto .ct-silencio .ct-noche. Cada app los adopta
  //    como quiera; LoginCT.casa() los devuelve y LoginCT.alCasa(fn) avisa cuando cambian.
  const CASA_LLAVE = 'ct_casa', CASA_CLAVES = ['texto', 'contraste', 'movimiento', 'sonido', 'noche'];
  const leerCasa = () => { try { return JSON.parse(localStorage.getItem(CASA_LLAVE) || '{}'); } catch { return {}; } };
  let casaOyentes = [], casaPend = {};
  const casaPendiente = () => { const c = casaPend; casaPend = {}; return c; };
  const pintarCasa = (c) => { const h = document.documentElement; h.classList.toggle('ct-texto-grande', c.texto === 'grande'); h.classList.toggle('ct-contraste', c.contraste === '1'); h.classList.toggle('ct-quieto', c.movimiento === 'reducido'); h.classList.toggle('ct-silencio', c.sonido === 'silencio'); h.classList.toggle('ct-noche', c.noche === '1'); h.style.setProperty('--ct-texto', c.texto === 'grande' ? '1.15' : '1'); };
  const aplicarCasa = (nube, desdeNube) => { const local = leerCasa(); let cambio = false; for (const k of CASA_CLAVES) { const n = nube[k]; if (!n) continue; const l = local[k]; if (!l || l.t < n.t) { local[k] = { v: n.v, t: n.t }; cambio = true; } } if (cambio || desdeNube) { try { localStorage.setItem(CASA_LLAVE, JSON.stringify(local)); } catch {} pintarCasa(Object.fromEntries(Object.entries(local).map(([k, x]) => [k, x.v]))); if (cambio) casaOyentes.forEach((f) => f(LoginCT.casa())); } };
  LoginCT.casa = () => Object.fromEntries(Object.entries(leerCasa()).map(([k, x]) => [k, x.v]));
  LoginCT.casaPon = (k, v) => { if (!CASA_CLAVES.includes(k)) return; const local = leerCasa(); local[k] = { v: String(v), t: Date.now() }; try { localStorage.setItem(CASA_LLAVE, JSON.stringify(local)); } catch {} casaPend[k] = local[k]; pintarCasa(LoginCT.casa()); casaOyentes.forEach((f) => f(LoginCT.casa())); const pase = LoginCT.pase(); if (pase) fetch(EMISOR + '/api/prefs', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pase, casa: casaPendiente() }) }).catch(() => {}); };
  LoginCT.alCasa = (fn) => { casaOyentes.push(fn); };
  pintarCasa(LoginCT.casa());
  if (!document.getElementById('login-ct-casa')) { const st = document.createElement('style'); st.id = 'login-ct-casa'; st.textContent = 'html.ct-quieto *,html.ct-quieto *::before,html.ct-quieto *::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}'; (document.head || document.documentElement).appendChild(st); }

  // ── El uso: tiempo real de uso por servicio (pestaña visible y algo de actividad en los últimos 2 min), visitas y hora.
  //    Se manda cada minuto y al salir de la página. Solo con cuenta; sin cuenta no se guarda nada.
  let usoSeg = 0, usoT = Date.now(), usoAct = Date.now(), usoVisita = true;
  const esMovil = () => matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) <= 820;
  for (const ev of ['pointerdown', 'keydown', 'touchstart', 'wheel']) addEventListener(ev, () => { usoAct = Date.now(); }, { passive: true, capture: true });
  setInterval(() => { const ahora = Date.now(); if (!document.hidden && ahora - usoAct < 120000) usoSeg += Math.min(2, (ahora - usoT) / 1000); usoT = ahora; }, 1000);
  const mandarUso = (fin) => { const pase = LoginCT.pase(); const seg = Math.floor(usoSeg); if (!pase || (seg < 1 && !usoVisita)) return; const cuerpoU = JSON.stringify({ pase, seg, hora: new Date().getHours(), movil: esMovil() ? 1 : 0, visita: usoVisita ? 1 : 0 }); usoSeg -= seg; usoVisita = false; if (fin && navigator.sendBeacon) navigator.sendBeacon(EMISOR + '/api/uso', new Blob([cuerpoU], { type: 'application/json' })); else fetch(EMISOR + '/api/uso', { method: 'POST', headers: { 'content-type': 'application/json' }, body: cuerpoU, keepalive: true }).catch(() => {}); };
  setInterval(() => mandarUso(false), 60000); addEventListener('pagehide', () => mandarUso(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) mandarUso(true); });
  setTimeout(() => mandarUso(false), 4000);

  if (LoginCT.quien()) setTimeout(sincronizar, recien ? 0 : 400);
  oyentes.push(() => sincronizar());
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montarTodos); else montarTodos();
  if (recien) setTimeout(() => oyentes.forEach((f) => f(LoginCT.quien())), 0);
  // Reconocer en silencio: si aquí no hay sesión (o su pase ya tiene un día: así llegan su foto y su nombre al día), se le pregunta a la casa en un marco oculto.
  // Si la persona ya entró en cualquier otro servicio, aparece dentro sin pulsar nada; si no, no pasa nada visible.
  const q0 = cuerpo(lee());
  if (!/salio=1/.test(location.hash) && (!q0 || q0.exp - Date.now() / 1000 < 7 * 86400 || Date.now() / 1000 - (q0.iat || 0) > 86400) && !sessionStorage.getItem('ct_pregunte')) {
    try { sessionStorage.setItem('ct_pregunte', '1'); } catch {}
    const f = document.createElement('iframe'); f.src = EMISOR + '/renovar?para=' + encodeURIComponent(location.host); f.style.cssText = 'position:absolute;width:0;height:0;border:0;opacity:0;pointer-events:none'; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
    const fin = () => { try { f.remove(); } catch {} };
    addEventListener('message', (e) => {
      if (e.origin !== EMISOR || !e.data || e.source !== f.contentWindow) return;
      if (e.data.ct === 'pase' && typeof e.data.pase === 'string' && cuerpo(e.data.pase)) { try { localStorage.setItem(LLAVE, e.data.pase); } catch {} const nuevo = !q0; montarTodos(); if (nuevo) { oyentes.forEach((fn) => fn(LoginCT.quien())); } }
      fin();
    });
    f.onerror = fin; setTimeout(fin, 15000);
    (document.body || document.documentElement).appendChild(f);
  }
})();
