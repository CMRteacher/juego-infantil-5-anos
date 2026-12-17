// ============================================================================
// EVALUATION.JS — Módulo de Evaluación Curricular Infantil 5 Años (LOMLOE)
// Asociado a las clases de la Ruleta (5 Años B y Otra Clase), configurable
// por Comunidad Autónoma, con registro local, impresión PDF, CSV y envío.
// ============================================================================

const CCAA_CURRICULA = {
  andalucia: {
    name: "Andalucía",
    norm: "Decreto 100/2023 y Orden de 30 de mayo de 2023 (2.º Ciclo Ed. Infantil · 5 años)",
    codes: ["CA.1.2", "DEE.1.1", "DEE.1.3", "DEE.3.1", "CRR.3.2", "CRR.2.1"]
  },
  aragon: {
    name: "Aragón",
    norm: "Orden ECD/853/2022 · Currículo 2.º Ciclo Educación Infantil",
    codes: ["CA.CE1.2", "DEE.CE2.1", "DEE.CE1.2", "DEE.CE3.1", "CRR.CE3.2", "CRR.CE2.1"]
  },
  asturias: {
    name: "Principado de Asturias",
    norm: "Decreto 56/2022 · Currículo 2.º Ciclo Educación Infantil",
    codes: ["CA.1.2", "DEE.2.1", "DEE.1.2", "DEE.3.1", "CRR.3.2", "CRR.2.1"]
  },
  baleares: {
    name: "Illes Balears",
    norm: "Decret 30/2022 · Currículum 2n Cicle Educació Infantil",
    codes: ["CA.1.2", "DEE.2.1", "DEE.1.2", "DEE.3.1", "CRR.3.2", "CRR.2.1"]
  },
  canarias: {
    name: "Canarias",
    norm: "Decreto 196/2022 · Currículo 2.º Ciclo Educación Infantil",
    codes: ["CA.CE1.2", "DEE.CE2.1", "DEE.CE1.2", "DEE.CE3.1", "CRR.CE3.2", "CRR.CE2.1"]
  },
  cantabria: {
    name: "Cantabria",
    norm: "Decreto 66/2022 · Currículo 2.º Ciclo Educación Infantil",
    codes: ["CA.1.2", "DEE.2.1", "DEE.1.2", "DEE.3.1", "CRR.3.2", "CRR.2.1"]
  },
  castillalamancha: {
    name: "Castilla-La Mancha",
    norm: "Decreto 80/2022 · Currículo 2.º Ciclo Educación Infantil",
    codes: ["CA.1.2", "DEE.2.1", "DEE.1.2", "DEE.3.1", "CRR.3.2", "CRR.2.1"]
  },
  castillayleon: {
    name: "Castilla y León",
    norm: "Decreto 37/2022 · Currículo 2.º Ciclo Educación Infantil",
    codes: ["CA.1.2", "DEE.2.1", "DEE.1.2", "DEE.3.1", "CRR.3.2", "CRR.2.1"]
  },
  cataluna: {
    name: "Cataluña / Catalunya",
    norm: "Decret 21/2023 · Ordenació dels ensenyaments d'Educació Infantil",
    codes: ["E1.C1", "E2.C2", "E2.C1", "E2.C3", "E3.C3", "E3.C2"]
  },
  valencia: {
    name: "Comunitat Valenciana",
    norm: "Decret 100/2022 · Ordenació i currículum d'Educació Infantil",
    codes: ["CA.CE1", "DEE.CE2", "DEE.CE1", "DEE.CE3", "CRR.CE3", "CRR.CE2"]
  },
  extremadura: {
    name: "Extremadura",
    norm: "Decreto 98/2022 · Currículo 2.º Ciclo Educación Infantil",
    codes: ["CA.1.2", "DEE.2.1", "DEE.1.2", "DEE.3.1", "CRR.3.2", "CRR.2.1"]
  },
  galicia: {
    name: "Galicia",
    norm: "Decreto 150/2022 · Currículo 2.º Ciclo Educación Infantil",
    codes: ["CA.CA1.2", "DEE.CA2.1", "DEE.CA1.2", "DEE.CA3.1", "CRR.CA3.2", "CRR.CA2.1"]
  },
  madrid: {
    name: "Comunidad de Madrid",
    norm: "Decreto 36/2022 · Currículo 2.º Ciclo Educación Infantil",
    codes: ["A1.C1.2", "A2.C2.1", "A2.C1.2", "A2.C3.1", "A3.C3.2", "A3.C2.1"]
  },
  murcia: {
    name: "Región de Murcia",
    norm: "Decreto 196/2022 · Currículo 2.º Ciclo Educación Infantil",
    codes: ["CA.1.2", "DEE.2.1", "DEE.1.2", "DEE.3.1", "CRR.3.2", "CRR.2.1"]
  },
  navarra: {
    name: "Comunidad Foral de Navarra",
    norm: "Decreto Foral 61/2022 · Currículo 2.º Ciclo Educación Infantil",
    codes: ["CA.1.2", "DEE.2.1", "DEE.1.2", "DEE.3.1", "CRR.3.2", "CRR.2.1"]
  },
  paisvasco: {
    name: "País Vasco / Euskadi",
    norm: "Decreto 75/2023 · Currículo de Educación Infantil (LOMLOE)",
    codes: ["CA.CE1.2", "DEE.CE2.1", "DEE.CE1.2", "DEE.CE3.1", "CRR.CE3.2", "CRR.CE2.1"]
  },
  rioja: {
    name: "La Rioja",
    norm: "Decreto 36/2022 · Currículo 2.º Ciclo Educación Infantil",
    codes: ["CA.1.2", "DEE.2.1", "DEE.1.2", "DEE.3.1", "CRR.3.2", "CRR.2.1"]
  },
  ceuta_melilla: {
    name: "Ceuta y Melilla (Territorio MEFD)",
    norm: "Real Decreto 95/2022 y Orden EFP/608/2022 · 2.º Ciclo Ed. Infantil",
    codes: ["CA.1.2", "DEE.2.1", "DEE.1.2", "DEE.3.1", "CRR.3.2", "CRR.2.1"]
  }
};

// 6 Criterios de Evaluación Oficiales LOMLOE (Infantil 5 Años) mapeados a los 12 juegos
const INFANTIL_CRITERIA = [
  {
    id: "c1",
    area: "Área 1 · Crecimiento en Armonía",
    shortTitle: "Motricidad y Orientación",
    desc: "Coordina el movimiento óculo-manual, la precisión táctil y la orientación espacial en desplazamientos y laberintos.",
    games: [1, 2, 4]
  },
  {
    id: "c2",
    area: "Área 2 · Descubrimiento y Exploración",
    shortTitle: "Cálculo (Sumas y Restas)",
    desc: "Utiliza el conteo y resuelve situaciones visuales sencillas de suma y resta hasta el 10 y el 20.",
    games: [3]
  },
  {
    id: "c3",
    area: "Área 2 · Descubrimiento y Exploración",
    shortTitle: "Lógica, Series y Memoria",
    desc: "Identifica atributos, continúa seriaciones lógicas, discrimina el elemento intruso y ejercita la atención y memoria visual.",
    games: [5, 6, 8, 12]
  },
  {
    id: "c4",
    area: "Área 2 · Descubrimiento y Exploración",
    shortTitle: "Medio Natural (Aves)",
    desc: "Reconoce características, hábitats y curiosidades de las aves mostrando curiosidad y respeto por los seres vivos.",
    games: [7, 11]
  },
  {
    id: "c5",
    area: "Área 3 · Comunicación y Representación",
    shortTitle: "Sílabas y Lectura Global",
    desc: "Desarrolla la conciencia silábica y asocia imágenes reales con palabras escritas en mayúsculas y minúsculas.",
    games: [9, 10]
  },
  {
    id: "c6",
    area: "Área 3 · Comunicación y Representación",
    shortTitle: "Comprensión Oral y Sonidos",
    desc: "Comprende consignas orales, pistas y adivinanzas, e identifica cantos y sonidos reales del entorno natural.",
    games: [6, 7, 8, 10, 11, 12]
  }
];

let selectedCCAA = localStorage.getItem("infantil5_ccaa_v1") || "andalucia";
if (!CCAA_CURRICULA[selectedCCAA]) selectedCCAA = "andalucia";

let evalClassMode = "aula"; // "aula" (5 Años B) o "custom" (Otra Clase)
let selectedEvalStudent = null; // null = vista de clase completa, string = informe individual

function getEvalContext() {
  const isAula = evalClassMode === "aula";
  const roster = isAula ? AULA_CLASS_LIST : customClassList;
  const statsMap = isAula ? statsAula : statsCustom;
  const className = isAula ? "Infantil 5 Años B" : "Otra Clase (Personalizada)";
  const ccaa = CCAA_CURRICULA[selectedCCAA] || CCAA_CURRICULA.andalucia;
  return { isAula, roster, statsMap, className, ccaa };
}

function computeCriterionMetrics(studentStats, criterion) {
  if (!studentStats || !studentStats.byGame) {
    return { hits: 0, total: 0, pct: null };
  }
  let hits = 0, total = 0;
  criterion.games.forEach(gid => {
    const g = studentStats.byGame[gid];
    if (g) {
      hits += g.hits || 0;
      total += g.total || 0;
    }
  });
  return { hits, total, pct: total > 0 ? Math.round((hits / total) * 100) : null };
}

function getInfantilGrade(pct) {
  if (pct === null || pct === undefined) {
    return { code: "—", label: "Sin evaluar", color: "#94a3b8", bg: "rgba(148,163,184,0.16)" };
  }
  if (pct >= 85) {
    return { code: "C", label: "Conseguido", color: "#34d399", bg: "rgba(16,185,129,0.22)" };
  }
  if (pct >= 60) {
    return { code: "EP", label: "En Proceso", color: "#fbbf24", bg: "rgba(245,158,11,0.22)" };
  }
  return { code: "NR", label: "Iniciado", color: "#38bdf8", bg: "rgba(56,189,248,0.22)" };
}

function setEvalCCAA(key) {
  if (!CCAA_CURRICULA[key]) return;
  selectedCCAA = key;
  localStorage.setItem("infantil5_ccaa_v1", key);
  renderEvaluationView();
}

function setEvalClassMode(mode) {
  evalClassMode = (mode === "custom") ? "custom" : "aula";
  selectedEvalStudent = null;
  renderEvaluationView();
}

function openStudentEvaluation(studentName) {
  selectedEvalStudent = studentName;
  renderEvaluationView();
}

function closeStudentEvaluation() {
  selectedEvalStudent = null;
  renderEvaluationView();
}

function renderEvaluationView() {
  const container = document.getElementById("eval-root");
  if (!container) return;

  const { roster, statsMap, className, ccaa } = getEvalContext();
  const todayStr = new Date().toLocaleDateString("es-ES", { day: "2-digit", month: "long", year: "numeric" });

  // Build CCAA selector options
  const ccaaOpts = Object.keys(CCAA_CURRICULA)
    .map(k => `<option value="${k}" ${k === selectedCCAA ? "selected" : ""}>${CCAA_CURRICULA[k].name}</option>`)
    .join("");

  // Criteria legend badges
  const criteriaLegendHTML = INFANTIL_CRITERIA.map((cr, idx) => `
    <div style="background:rgba(255,255,255,0.06); border:1.5px solid rgba(56,189,248,0.35); border-radius:12px; padding:8px 10px; text-align:left;">
      <div style="font-size:0.78rem; color:#fde047; font-weight:800;">${ccaa.codes[idx]} · ${cr.shortTitle}</div>
      <div style="font-size:0.74rem; color:#cbd5e1; margin-top:2px; line-height:1.25;">${cr.desc}</div>
    </div>
  `).join("");

  let bodyHTML = "";

  if (selectedEvalStudent) {
    // ===== INDIVIDUAL STUDENT REPORT CARD =====
    const st = statsMap[selectedEvalStudent] || { turns: 0, hits: 0, total: 0, byGame: {} };
    const globalPct = st.total > 0 ? Math.round((st.hits / st.total) * 100) : null;
    const globalGrade = getInfantilGrade(globalPct);

    const rowsHTML = INFANTIL_CRITERIA.map((cr, idx) => {
      const m = computeCriterionMetrics(st, cr);
      const g = getInfantilGrade(m.pct);
      const gamesNames = cr.games.map(id => GAMES_INFO[id - 1] ? GAMES_INFO[id - 1].title : `Juego ${id}`).join(", ");
      return `
        <tr>
          <td><strong>${ccaa.codes[idx]}</strong><br><small style="color:#93c5fd;">${cr.area}</small></td>
          <td><strong>${cr.shortTitle}</strong><br><small style="color:#cbd5e1;">${cr.desc}</small><br><small style="color:#6ee7b7;">Juegos: ${gamesNames}</small></td>
          <td style="text-align:center;">${m.total > 0 ? `${m.hits} / ${m.total}` : "—"}</td>
          <td style="text-align:center;"><strong>${m.pct !== null ? m.pct + "%" : "—"}</strong></td>
          <td style="text-align:center;">
            <span style="display:inline-block; padding:4px 10px; border-radius:99px; font-weight:800; font-size:0.82rem; color:${g.color}; background:${g.bg}; border:1.5px solid ${g.color};">
              ${g.label} (${g.code})
            </span>
          </td>
        </tr>
      `;
    }).join("");

    bodyHTML = `
      <div style="width:100%; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:8px;" class="no-print">
        <button class="btn-pill btn-scores" onclick="closeStudentEvaluation()">⬅️ Volver a toda la clase</button>
        <div style="font-size:1.1rem; color:#fde047; font-weight:700;">📄 Boletín Individual: <strong>${selectedEvalStudent}</strong></div>
      </div>

      <div class="eval-print-sheet" style="width:100%;">
        <div style="background:rgba(30,58,138,0.42); border:2px solid #fbbf24; border-radius:16px; padding:12px 16px; margin-bottom:10px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div style="text-align:left;">
            <div style="font-family:'Righteous'; font-size:1.35rem; color:#fde047;">🌟 Alumno/a: ${selectedEvalStudent}</div>
            <div style="font-size:0.88rem; color:#e2e8f0;">Clase: <strong>${className}</strong> · Comunidad: <strong>${ccaa.name}</strong> · Fecha: ${todayStr}</div>
            <div style="font-size:0.8rem; color:#bae6fd;">Marco curricular: ${ccaa.norm}</div>
          </div>
          <div style="text-align:center; background:rgba(15,23,42,0.7); padding:8px 16px; border-radius:14px; border:2px solid ${globalGrade.color};">
            <div style="font-size:0.74rem; color:#cbd5e1;">VALORACIÓN GLOBAL</div>
            <div style="font-family:'Righteous'; font-size:1.25rem; color:${globalGrade.color};">${globalGrade.label} ${globalPct !== null ? `(${globalPct}%)` : ""}</div>
            <div style="font-size:0.78rem; color:#e2e8f0;">${st.hits} aciertos / ${st.total} intentos</div>
          </div>
        </div>

        <div style="overflow-x:auto; width:100%;">
          <table class="score-table eval-table">
            <thead>
              <tr>
                <th>Criterio (${ccaa.name})</th>
                <th>Descripción y Actividades Evaluadas</th>
                <th style="text-align:center;">Aciertos</th>
                <th style="text-align:center;">%</th>
                <th style="text-align:center;">Nivel Infantil</th>
              </tr>
            </thead>
            <tbody>${rowsHTML}</tbody>
          </table>
        </div>
      </div>
    `;
  } else {
    // ===== FULL CLASS EVALUATION MATRIX =====
    const sorted = [...roster].sort((a, b) => {
      const sa = statsMap[a] || { hits: 0, total: 0 };
      const sb = statsMap[b] || { hits: 0, total: 0 };
      return (sb.hits || 0) - (sa.hits || 0);
    });

    const thCriteria = INFANTIL_CRITERIA.map((cr, idx) =>
      `<th style="text-align:center;" title="${cr.desc}">${ccaa.codes[idx]}<br><small style="font-weight:400; color:#bae6fd;">${cr.shortTitle.split(" ")[0]}</small></th>`
    ).join("");

    const rowsHTML = sorted.map((name, i) => {
      const st = statsMap[name] || { turns: 0, hits: 0, total: 0, byGame: {} };
      const pct = st.total > 0 ? Math.round((st.hits / st.total) * 100) : null;
      const g = getInfantilGrade(pct);

      const critCells = INFANTIL_CRITERIA.map(cr => {
        const m = computeCriterionMetrics(st, cr);
        const cg = getInfantilGrade(m.pct);
        return `<td style="text-align:center;">
          <span style="display:inline-block; min-width:44px; padding:3px 7px; border-radius:8px; font-weight:800; font-size:0.78rem; color:${cg.color}; background:${cg.bg}; border:1px solid ${cg.color};" title="${m.total > 0 ? m.hits + '/' + m.total + ' (' + m.pct + '%)' : 'Sin datos aún'}">
            ${cg.code}${m.pct !== null ? ` ${m.pct}%` : ""}
          </span>
        </td>`;
      }).join("");

      return `
        <tr>
          <td>${i + 1}</td>
          <td>
            <button onclick="openStudentEvaluation('${name.replace(/'/g, "\\'")}')" style="background:none; border:none; color:#fde047; font-family:'Fredoka',sans-serif; font-weight:700; font-size:0.95rem; cursor:pointer; text-decoration:underline; text-align:left;" title="Ver boletín individual">
              ${name}
            </button>
          </td>
          <td style="text-align:center;">${st.turns || 0}</td>
          ${critCells}
          <td style="text-align:center;">
            <span style="display:inline-block; padding:3px 9px; border-radius:99px; font-weight:800; font-size:0.8rem; color:${g.color}; background:${g.bg}; border:1px solid ${g.color};">
              ${g.label}${pct !== null ? ` (${pct}%)` : ""}
            </span>
          </td>
        </tr>
      `;
    }).join("");

    bodyHTML = `
      <div class="eval-print-sheet" style="width:100%;">
        <div class="print-only-header" style="display:none; margin-bottom:10px; border-bottom:2px solid #0f172a; padding-bottom:8px;">
          <h2 style="font-size:1.4rem; margin-bottom:4px;">Informe de Evaluación — Infantil 5 Años (${className})</h2>
          <div><strong>Comunidad Autónoma:</strong> ${ccaa.name} · <strong>Normativa:</strong> ${ccaa.norm} · <strong>Fecha:</strong> ${todayStr}</div>
        </div>

        <p style="font-size:0.88rem; color:#bae6fd; margin-bottom:6px; text-align:left;" class="no-print">
          👆 Toca el <strong>nombre de cualquier alumno/a</strong> para abrir su boletín individual por criterios. Escala:
          <strong style="color:#34d399;">C = Conseguido (≥85%)</strong> ·
          <strong style="color:#fbbf24;">EP = En Proceso (60–84%)</strong> ·
          <strong style="color:#38bdf8;">NR = Iniciado (&lt;60%)</strong>
        </p>

        <div style="overflow-x:auto; width:100%;">
          <table class="score-table eval-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Alumno/a</th>
                <th style="text-align:center;">Turnos</th>
                ${thCriteria}
                <th style="text-align:center;">Global</th>
              </tr>
            </thead>
            <tbody>${rowsHTML}</tbody>
          </table>
        </div>

        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:8px; width:100%; margin-top:12px;">
          ${criteriaLegendHTML}
        </div>
      </div>
    `;
  }

  container.innerHTML = `
    <!-- AVISO LEGAL / PRIVACIDAD DE REGISTRO LOCAL -->
    <div class="local-privacy-notice">
      <span style="font-size:1.35rem; flex-shrink:0;">🔒</span>
      <div>
        <strong>Aviso de Registro Local:</strong> Los resultados de evaluación se guardan <strong>únicamente de forma local en este dispositivo/navegador</strong> (no se envían ni almacenan en ningún servidor externo). Para conservarlos o compartirlos con el centro o las familias, usa los botones de <strong>Imprimir / PDF</strong>, <strong>Guardar CSV</strong> o <strong>Enviar</strong>.
      </div>
    </div>

    <!-- BARRA DE CONTROL: CLASE + COMUNIDAD AUTÓNOMA + EXPORTAR/ENVIAR/IMPRIMIR -->
    <div style="width:100%; display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:space-between; background:rgba(255,255,255,0.06); padding:10px 14px; border-radius:16px; border:2px solid rgba(56,189,248,0.35); margin-bottom:10px;" class="no-print">
      <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
        <button class="btn-pill ${evalClassMode === "aula" ? "btn-roulette" : "btn-scores"}" style="padding:7px 14px; font-size:0.84rem; ${evalClassMode === "aula" ? "box-shadow:0 0 0 3px #fde047;" : "opacity:0.8;"}" onclick="setEvalClassMode('aula')">
          🎯 Clase 5 Años B (${AULA_CLASS_LIST.length})
        </button>
        <button class="btn-pill ${evalClassMode === "custom" ? "btn-roulette" : "btn-scores"}" style="padding:7px 14px; font-size:0.84rem; ${evalClassMode === "custom" ? "box-shadow:0 0 0 3px #fde047;" : "opacity:0.8;"}" onclick="setEvalClassMode('custom')">
          🎤 Otra Clase (${customClassList.length})
        </button>
        <label style="display:inline-flex; align-items:center; gap:6px; font-size:0.84rem; color:#fde047; font-weight:700;">
          🗺️ Comunidad:
          <select onchange="setEvalCCAA(this.value)" style="background:#0f172a; color:#fde047; border:2px solid #fbbf24; border-radius:50px; padding:6px 12px; font-family:'Fredoka',sans-serif; font-weight:700; font-size:0.82rem; cursor:pointer; outline:none;">
            ${ccaaOpts}
          </select>
        </label>
      </div>

      <div style="display:flex; flex-wrap:wrap; gap:7px; align-items:center;">
        <button class="btn-pill btn-pause" style="font-size:0.84rem; padding:7px 14px;" onclick="printEvaluationReport()">🖨️ Imprimir / PDF</button>
        <button class="btn-pill btn-music" style="font-size:0.84rem; padding:7px 14px; background:linear-gradient(135deg,#10b981,#059669); color:#fff;" onclick="downloadEvaluationCSV()">💾 Guardar CSV (Excel)</button>
        <button class="btn-pill btn-scores" style="font-size:0.84rem; padding:7px 14px;" onclick="shareEvaluationResults()">📤 Enviar / Compartir</button>
        <button class="btn-pill" style="background:linear-gradient(135deg,#6366f1,#4f46e5); border:2px solid #c7d2fe; font-size:0.84rem; padding:7px 14px;" onclick="emailEvaluationResults()">✉️ Email</button>
      </div>
    </div>

    <div style="width:100%; font-size:0.85rem; color:#a7f3d0; text-align:left; margin-bottom:8px; padding:0 4px;" class="no-print">
      📚 <strong>Normativa aplicada (${ccaa.name}):</strong> ${ccaa.norm}
    </div>

    ${bodyHTML}
  `;
}

function buildEvaluationPlainText() {
  const { roster, statsMap, className, ccaa } = getEvalContext();
  const dateStr = new Date().toLocaleDateString("es-ES");
  const lines = [
    `INFORME DE EVALUACIÓN — INFANTIL 5 AÑOS (${className})`,
    `Comunidad Autónoma: ${ccaa.name}`,
    `Normativa: ${ccaa.norm}`,
    `Fecha: ${dateStr}`,
    `Nota: Registro local generado desde el dispositivo del aula.`,
    ""
  ];

  const targets = selectedEvalStudent ? [selectedEvalStudent] : roster;
  targets.forEach(name => {
    const st = statsMap[name] || { turns: 0, hits: 0, total: 0, byGame: {} };
    const pct = st.total > 0 ? Math.round((st.hits / st.total) * 100) : null;
    const g = getInfantilGrade(pct);
    if (!selectedEvalStudent && st.total === 0 && (st.turns || 0) === 0) return;

    lines.push(`• ${name} — Global: ${g.label}${pct !== null ? ` (${pct}%, ${st.hits}/${st.total})` : ""} · Turnos: ${st.turns || 0}`);
    INFANTIL_CRITERIA.forEach((cr, idx) => {
      const m = computeCriterionMetrics(st, cr);
      const cg = getInfantilGrade(m.pct);
      if (selectedEvalStudent || m.total > 0) {
        lines.push(`   - ${ccaa.codes[idx]} (${cr.shortTitle}): ${cg.label}${m.pct !== null ? ` (${m.pct}%, ${m.hits}/${m.total})` : ""}`);
      }
    });
  });

  if (lines.length <= 6) {
    lines.push("Todavía no hay actividades registradas en esta clase. ¡Juega alguna partida para generar datos!");
  }
  return lines.join("\n");
}

function printEvaluationReport() {
  window.print();
}

function downloadEvaluationCSV() {
  const { roster, statsMap, className, ccaa } = getEvalContext();
  const targets = selectedEvalStudent ? [selectedEvalStudent] : roster;
  const sep = ";"; // Excel en español abre ';' en columnas automáticamente
  const headers = [
    "Comunidad Autónoma", "Clase", "Alumno/a", "Turnos", "Aciertos Globales", "Intentos Globales", "Éxito Global (%)", "Valoración Global",
    ...INFANTIL_CRITERIA.map((cr, idx) => `${ccaa.codes[idx]} ${cr.shortTitle}`)
  ];

  const rows = [headers.join(sep)];
  targets.forEach(name => {
    const st = statsMap[name] || { turns: 0, hits: 0, total: 0, byGame: {} };
    const pct = st.total > 0 ? Math.round((st.hits / st.total) * 100) : null;
    const g = getInfantilGrade(pct);
    const critVals = INFANTIL_CRITERIA.map(cr => {
      const m = computeCriterionMetrics(st, cr);
      const cg = getInfantilGrade(m.pct);
      return m.pct !== null ? `${cg.label} (${m.pct}%)` : "Sin evaluar";
    });
    const cols = [
      ccaa.name, className, name, st.turns || 0, st.hits || 0, st.total || 0,
      pct !== null ? pct : "", g.label, ...critVals
    ].map(v => `"${String(v).replace(/"/g, '""')}"`);
    rows.push(cols.join(sep));
  });

  const csvContent = "\uFEFF" + rows.join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const slug = (selectedEvalStudent || className).toLowerCase().replace(/[^a-z0-9]+/g, "-");
  a.href = url;
  a.download = `evaluacion-infantil5-${selectedCCAA}-${slug}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function shareEvaluationResults() {
  const text = buildEvaluationPlainText();
  const title = selectedEvalStudent
    ? `Evaluación Infantil 5 Años — ${selectedEvalStudent}`
    : `Evaluación Infantil 5 Años — ${getEvalContext().className}`;

  if (navigator.share) {
    try {
      await navigator.share({ title, text });
      return;
    } catch (e) {
      if (e && e.name === "AbortError") return;
    }
  }
  // Fallback: copy to clipboard + offer email
  try {
    await navigator.clipboard.writeText(text);
    alert("📋 ¡Informe copiado al portapapeles! Ya puedes pegarlo en WhatsApp, Correo o tu Cuaderno del Profe.");
  } catch (e) {
    emailEvaluationResults();
  }
}

function emailEvaluationResults() {
  const { className, ccaa } = getEvalContext();
  const subject = encodeURIComponent(`Evaluación Infantil 5 Años (${ccaa.name}) — ${selectedEvalStudent || className}`);
  const body = encodeURIComponent(buildEvaluationPlainText());
  window.location.href = `mailto:?subject=${subject}&body=${body}`;
}
