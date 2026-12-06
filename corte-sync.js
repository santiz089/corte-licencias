/* =============================================================
   corte-sync.js · Llena Final.html con la captura en tiempo real
   - Lo capturado por ventanillas y oficial llega solo (campos con
     borde azul, de solo lectura).
   - Lo que se escribe a mano aquí (folios finales, etc.) se guarda
     en el mismo registro del día, para no perderlo si se cierra.
   - Botón «✏️ Editar»: desbloquea los campos de la captura para
     corregirlos. Cada corrección se guarda en corr/<campo> y tiene
     prioridad sobre la captura (se ve en naranja).
   ============================================================= */
(async function () {
  const params = new URLSearchParams(location.search);
  const FECHA = (params.get("fecha") && /^\d{4}-\d{2}-\d{2}$/.test(params.get("fecha"))) ? params.get("fecha") : Corte.dateKey();
  const HORAS = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
  const TRAMITE_CAMPO = {
    NP: "m1-nueva-perm", NA: "m1-nuevas", RA: "m1-renovaciones", RepA: "m1-rep-3", D3: "m1-digitales-verde",
    DNP: "m1-digitales-lila", P: "m1-permisos", RepP: "m1-rep-permiso", RepPerm: "m1-rep-perm", RepNP: "m1-rep-nueva-perm"
  };
  // Folios iniciales: se escriben a mano en este corte y NO se guardan en la base de datos
  const NO_GUARDAR = new Set(["f-ini-verde", "f-ini-verde-2", "f-ini-lila", "f-ini-lila-2"]);

  const $id = id => document.getElementById(id);

  // Ajustes por anotaciones de folios (se capturan en los reportes de index.html).
  // Misma función que ajustesTot() de index.html: si cambias una, cambia la otra.
  const TR_CODIGOS = ["NP", "RepNP", "DNP", "NA", "RA", "RepA", "D3", "P", "RepP", "RepPerm"];
  function ajustesTot(day) {
    const out = { tr: Object.fromEntries(TR_CODIGOS.map(c => [c, 0])), H: 0, M: 0, n: 0, porHora: {}, lista: [] };
    for (const [id, a] of Object.entries((day || {}).ajustes || {})) {
      if (!a || typeof a !== "object") continue;
      let n = 0;
      for (const c of TR_CODIGOS) { const v = Number((a.tr || {})[c]) || 0; out.tr[c] += v; n += v; }
      const H = Number(a.H) || 0, M = Number(a.M) || 0, h = Number(a.h);
      out.H += H; out.M += M; out.n += n;
      if (h >= 9 && h <= 20) {
        const ph = out.porHora[h] || (out.porHora[h] = { H: 0, M: 0, n: 0 });
        ph.H += H; ph.M += M; ph.n += n;
      }
      out.lista.push({ id, ...a, n });
    }
    return out;
  }
  const allInputs = [...document.querySelectorAll("input, textarea")];
  const keyOf = el => el.id || `n${allInputs.indexOf(el)}`;
  const elOf = key => key.startsWith("n") && /^n\d+$/.test(key) ? allInputs[+key.slice(1)] : $id(key);

  // Campos que llena la captura
  const aflH = [...document.querySelectorAll(".m1-aflu-h")], aflM = [...document.querySelectorAll(".m1-aflu-m")];
  const AUTO = new Set([
    ...aflH, ...aflM,
    ...Object.values(TRAMITE_CAMPO).map($id),
    $id("m1-lilas-canc"), $id("m1-verdes-canc"), $id("m1-lilas-canc-folios"), $id("m1-verdes-canc-folios"),
    $id("m4-citas-reg"), $id("m4-citas-atendidas"), $id("m4-citas-saf")
  ].filter(Boolean));
  AUTO.forEach(el => { el.readOnly = true; el.classList.add("auto-captura"); el.title = "Se llena solo desde la captura en tiempo real"; });

  /* ---------- indicador flotante ---------- */
  const badge = document.createElement("div");
  badge.className = "sync-badge";
  badge.innerHTML = `<span class="sync-dot" id="syncDot"></span><span id="syncTxt">Conectando…</span>
    <span class="sync-corr" id="syncCorr" hidden></span>
    <button type="button" class="sync-rest" id="syncRest" hidden>Restaurar captura</button>
    <button type="button" class="sync-edit" id="syncEdit" title="Corregir los datos que llegaron de la captura">✏️ Editar</button>
    <a href="index.html" target="_blank">Ir a captura</a>`;
  document.body.appendChild(badge);
  const hint = document.createElement("div");
  hint.className = "edit-hint";
  hint.hidden = true;
  hint.textContent = "✏️ Modo edición: corrige los campos que llegaron de la captura (borde naranja). Tus correcciones se guardan y tienen prioridad sobre la captura.";
  document.body.appendChild(hint);
  const setConn = (on, txt) => { $id("syncDot").className = "sync-dot " + (on ? "on" : "off"); $id("syncTxt").textContent = txt; };

  const store = await Corte.store();
  store.onConn(on => setConn(on, on ? (store.demo ? `Demo · ${FECHA}` : `En vivo · ${FECHA}`) : "Sin conexión"));

  /* ---------- aplicar datos del día ---------- */
  const setIf = (el, val) => { if (!el) return false; val = val == null ? "" : String(val); if (el.value !== val) { el.value = val; return true; } return false; };
  let editando = false;
  const capturaVal = {};     // lo que dice la captura en cada campo (para comparar con la corrección)
  let nCorr = 0;

  function apply(day) {
    let changed = false;
    // Campo de la captura: si tiene corrección a mano, gana la corrección
    const corr = day.corr || {};
    const setAuto = (el, val) => {
      if (!el) return false;
      const k = keyOf(el), cap = val == null ? "" : String(val), c = corr[k];
      capturaVal[k] = cap;
      el.classList.toggle("corregido", c != null);
      el.title = c != null ? `Corregido a mano · la captura dice: ${cap === "" ? "vacío" : cap}`
        : editando ? "Puedes corregir este dato" : "Se llena solo desde la captura en tiempo real";
      if (document.activeElement === el) return false;   // no escribir encima mientras se corrige
      return setIf(el, c != null ? c : cap);
    };
    nCorr = Object.keys(corr).filter(k => elOf(k) && AUTO.has(elOf(k))).length;
    pintarBadge();

    // 1) Captura en vivo
    const marks = [];
    for (const v of ["V1", "V2"]) {
      const g = (day.v || {})[v] || {};
      for (const h of Object.keys(g)) for (const s of Object.keys(g[h] || {})) { const m = g[h][s]; if (m && m.p && m.tr) marks.push({ h: +h, ...m }); }
    }
    // casillas + ajustes por anotaciones (nunca menos de 0)
    const aj = ajustesTot(day);
    HORAS.forEach((h, i) => {
      const m = marks.filter(x => x.h === h), ph = aj.porHora[h] || { H: 0, M: 0 };
      changed = setAuto(aflH[i], Math.max(0, m.filter(x => x.p[0] === "H").length + ph.H) || "") || changed;
      changed = setAuto(aflM[i], Math.max(0, m.filter(x => x.p[0] === "M").length + ph.M) || "") || changed;
    });
    for (const [c, id] of Object.entries(TRAMITE_CAMPO)) changed = setAuto($id(id), Math.max(0, marks.filter(x => x.tr === c).length + (aj.tr[c] || 0)) || "") || changed;


    const canc = Object.entries(day.canc || {}).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([, c]) => c);
    const lis = color => canc.filter(c => c.color === color).map(c => c.folio).sort((a, b) => Number(a) - Number(b));
    const cm = lis("morada"), cv = lis("verde");
    changed = setAuto($id("m1-lilas-canc"), cm.length || "") || changed;
    changed = setAuto($id("m1-verdes-canc"), cv.length || "") || changed;
    changed = setAuto($id("m1-lilas-canc-folios"), cm.join(", ")) || changed;
    changed = setAuto($id("m1-verdes-canc-folios"), cv.join(", ")) || changed;

    const ofi = day.ofi || {}, lleg = Object.values(ofi.llegadas || {});
    changed = setAuto($id("m4-citas-reg"), ofi.regSemovi || 0) || changed;
    changed = setAuto($id("m4-citas-atendidas"), lleg.filter(x => x.f === "semovi").length) || changed;
    changed = setAuto($id("m4-citas-saf"), lleg.filter(x => x.f === "saf").length) || changed;

    // 2) Campos escritos a mano en este corte (folios finales, tesorería, etc.)
    const fin = day.final || {};
    for (const [k, val] of Object.entries(fin)) {
      const el = elOf(k);
      if (!el || AUTO.has(el) || NO_GUARDAR.has(k) || document.activeElement === el) continue;
      changed = setIf(el, val) || changed;
    }

    // 3) Recalcular con la lógica original de script.js
    if (changed || !apply.done) {
      // f-ini-lila → cuadre de licencias · acta-f-ini → actas · .teso-calc-aflu → Tesorería (badges de Certis y Constancias)
      [$id("f-ini-lila"), $id("acta-f-ini"), document.querySelector(".teso-calc-aflu"), $id("m3-am")]
        .forEach(el => { if (el) el.dispatchEvent(new Event("input", { bubbles: true })); });
      apply.done = true;
    }
  }

  /* ---------- guardar lo que se escribe a mano ---------- */
  const timers = {};
  const saveManual = e => {
    if (!e.isTrusted) return;                     // ignorar los eventos que genera este script
    const el = e.target;
    if (!el.matches || !el.matches("input, textarea")) return;
    if (AUTO.has(el)) {
      if (!editando) return;
      const k = keyOf(el), cap = capturaVal[k] ?? "";
      el.classList.toggle("corregido", el.value !== cap);
      clearTimeout(timers[k]);
      // si se escribe lo mismo que la captura, la corrección se quita sola
      timers[k] = setTimeout(() => store.set(FECHA, `corr/${k}`, el.value === cap ? null : el.value), 400);
      return;
    }
    if (el.readOnly) return;
    const k = keyOf(el);
    if (NO_GUARDAR.has(k)) return;                // folios iniciales: solo en pantalla
    clearTimeout(timers[k]);
    timers[k] = setTimeout(() => store.set(FECHA, `final/${k}`, el.value === "" ? null : el.value), 400);
  };
  document.addEventListener("input", saveManual);
  document.addEventListener("change", saveManual);

  /* ---------- modo edición ---------- */
  function pintarBadge() {
    const c = $id("syncCorr"), r = $id("syncRest"), b = $id("syncEdit");
    if (!c) return;
    c.hidden = nCorr === 0;
    c.textContent = `${nCorr} ${nCorr === 1 ? "corregido" : "corregidos"}`;
    r.hidden = !editando || nCorr === 0;
    b.textContent = editando ? "✔ Listo" : "✏️ Editar";
    b.classList.toggle("activo", editando);
  }
  function setEditando(v) {
    editando = v;
    // para escribir cómodo: vista plana (la 3D inclina las hojas con el mouse)
    if (v && typeof setVista === "function" && typeof isFlatMode !== "undefined" && !isFlatMode) setVista("plana");
    AUTO.forEach(el => {
      el.readOnly = !v;
      if (!el.classList.contains("corregido")) el.title = v ? "Puedes corregir este dato" : "Se llena solo desde la captura en tiempo real";
    });
    document.body.classList.toggle("modo-edicion", v);
    hint.hidden = !v;
    pintarBadge();
  }
  $id("syncEdit").addEventListener("click", () => setEditando(!editando));
  $id("syncRest").addEventListener("click", async () => {
    if (!confirm(`Se quitarán ${nCorr} ${nCorr === 1 ? "corrección" : "correcciones"} y esos campos volverán a lo que dice la captura. ¿Continuar?`)) return;
    AUTO.forEach(el => clearTimeout(timers[keyOf(el)]));   // que ningún guardado pendiente vuelva a escribir una corrección
    if (AUTO.has(document.activeElement)) document.activeElement.blur();
    await store.remove(FECHA, "corr");
  });

  /* ---------- inicio de sesión (solo con Firebase) ---------- */
  let started = false;
  await store.init(user => {
    if (!user) {
      if (document.querySelector(".sync-login")) return;
      const ov = document.createElement("div");
      ov.className = "sync-login";
      ov.innerHTML = `<form><b>Entrar para ver el corte del día</b><input type="email" placeholder="Correo" autocomplete="username" required>
        <input type="password" placeholder="Contraseña" autocomplete="current-password" required><div class="err"></div><button>Entrar</button></form>`;
      ov.querySelector("form").onsubmit = async ev => {
        ev.preventDefault();
        const [em, pw] = ov.querySelectorAll("input");
        try { await store.login(em.value.trim(), pw.value); } catch { ov.querySelector(".err").textContent = "No se pudo entrar: revisa correo y contraseña."; }
      };
      document.body.appendChild(ov);
      return;
    }
    const ov = document.querySelector(".sync-login"); if (ov) ov.remove();
    if (!started) { started = true; store.watchDay(FECHA, d => apply(d || {})); }
  });
})();
