/* Ejercicios de Grado Medio. El progreso se guarda solo en este proyecto. */
(function (root) {
  'use strict';
  const fases = ['Ejemplo resuelto', 'Con pistas', 'Independiente'];
  const eleccion = (label, options, answer) => ({ label, kind: 'choice', options, answer });
  const numero = (label, answer, unit, units, tolerance = 0.02) =>
    ({ label, kind: 'number', answer, unit, units, tolerance });
  const etapa = (enunciado, checks, response, solution, hint) =>
    ({ enunciado, checks, response, solution, hint });
  const check = (label, options, answer) => ({ label, options, answer });
  const caso = (id, bid, title, source, stages) => ({ id, bid, title, source, stages });

  const logica = (p, o, b) => etapa(`La salida de una luz domótica es L = P ∧ O ∧ ¬B. Presencia P=${p}, oscuridad O=${o}, bloqueo B=${b}. Determina L.`,
    [check('Tratamiento de B', ['Negar B primero', 'Sumar B', 'Ignorar B'], 0),
     check('Operación', ['AND entre P, O y ¬B', 'OR entre todas', 'Restar B a P'], 0)],
    eleccion('Estado de la luz', ['0 · apagada', '1 · encendida'], Number(Boolean(p && o && !b))),
    `L = ${p} ∧ ${o} ∧ ¬${b} = ${Number(Boolean(p && o && !b))}. Es un estado lógico sin unidad.`,
    'La luz solo se enciende si se cumplen las tres condiciones.');
  const caida = (l, i, s) => etapa(`Conductor de cobre monofásico: longitud de ida ${l} m, corriente ${i} A, sección ${s} mm² y conductividad 56 m/(Ω·mm²). Calcula la caída de tensión aproximada.`,
    [check('Recorrido eléctrico', ['Ida y vuelta: 2L', 'Solo ida: L', 'No interviene L'], 0),
     check('Fórmula', ['ΔU = 2LI/(γS)', 'ΔU = γS/(2LI)', 'ΔU = 2Lγ/(IS)'], 0)],
    numero('Caída de tensión', 2 * l * i / (56 * s), 'V', ['V', 'A', '%']),
    `ΔU = 2 × ${l} × ${i} / (56 × ${s}) = ${(2 * l * i / (56 * s)).toFixed(2)} V.`,
    'La corriente recorre fase y retorno.');
  const telecom = (frecuencia) => etapa(`Una señal de radio tiene frecuencia ${frecuencia} MHz. Con velocidad aproximada de 300 000 000 m/s, calcula su longitud de onda.`,
    [check('Relación', ['λ = v / f', 'λ = v × f', 'λ = f / v'], 0),
     check('Conversión de frecuencia', ['MHz × 1 000 000 = Hz', 'MHz / 1 000 000 = Hz', 'MHz = Hz'], 0)],
    numero('Longitud de onda', 300 / frecuencia, 'm', ['m', 'Hz', 'MHz']),
    `λ = 300 / ${frecuencia} = ${(300 / frecuencia).toFixed(2)} m.`,
    'Usa 300 en el numerador cuando la frecuencia se expresa en MHz.');
  const trafo = (u1, n1, n2) => etapa(`Transformador ideal: ${u1} V en el primario, ${n1} espiras primarias y ${n2} secundarias. Calcula U₂.`,
    [check('Relación', ['U₁/U₂ = N₁/N₂', 'U₁×U₂ = N₁/N₂', 'U₁/U₂ = N₂/N₁'], 0),
     check('Despeje', ['U₂ = U₁×N₂/N₁', 'U₂ = U₁×N₁/N₂', 'U₂ = N₁/(U₁×N₂)'], 0)],
    numero('Tensión secundaria', u1 * n2 / n1, 'V', ['V', 'A', 'kV']),
    `U₂ = ${u1} × ${n2} / ${n1} = ${(u1 * n2 / n1).toFixed(2)} V.`,
    'Compara la cantidad de espiras antes de calcular.');

  const casos = [
    caso('logica-domotica', 'pestana5b', 'Lógica de una luz domótica', { idx: 5, page: 20, label: 'U5 · Autómatas programables' },
      [logica(1, 1, 0), logica(1, 0, 0), logica(1, 1, 1)]),
    caso('caida-distribucion', 'pestana6', 'Caída de tensión en baja tensión', null,
      [caida(20, 10, 2.5), caida(30, 16, 4), caida(45, 20, 6)]),
    caso('onda-telecom', 'pestana7', 'Longitud de onda de una señal', null,
      [telecom(100), telecom(150), telecom(600)]),
    caso('transformador', 'pestana8', 'Relación de transformación', { idx: 4, page: 7, label: 'U4 · Transformadores' },
      [trafo(230, 1000, 100), trafo(400, 800, 200), trafo(1200, 600, 150)])
  ];
  function evaluar(stage, values) {
    const checks = stage.checks.map((check, index) =>
      values.checks[index] !== '' && Number(values.checks[index]) === check.answer);
    const response = stage.response;
    const unitCorrect = response.kind !== 'number' || values.unit === response.unit;
    let resultCorrect;
    if (response.kind === 'number') {
      const input = Number(String(values.result).trim().replace(',', '.'));
      resultCorrect = String(values.result).trim() !== '' && Number.isFinite(input) &&
        Math.abs(input - response.answer) <= Math.max(response.tolerance, Math.abs(response.answer) * 0.005);
    } else {
      resultCorrect = values.result !== '' && Number(values.result) === response.answer;
    }
    return { checks, resultCorrect, unitCorrect, allCorrect: checks.every(Boolean) && resultCorrect && unitCorrect };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { casos, evaluar };
  root.TALLER_GM_CASOS = casos;
  if (!root.document) return;

  const storageKey = 'universae_gm_taller_v1';
  const state = { bid: 'pestana5b', caseId: 'logica-domotica', attempts: 0 };
  let progress = {};
  try { progress = JSON.parse(root.localStorage.getItem(storageKey)) || {}; } catch (_) { progress = {}; }
  const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const current = () => casos.find(item => item.id === state.caseId);
  const level = () => Math.min(Number(progress[state.caseId]) || 0, 3);
  const save = (id, value) => {
    progress[id] = value;
    root.localStorage.setItem(storageKey, JSON.stringify(progress));
    if (value >= 3) root.PlanDiario?.completeWorkshop(id);
  };

  function select(name, values, selected = '') {
    return `<select name="${name}" ${name === 'unit' ? 'aria-label="Unidad"' : ''} required><option value="" ${selected === '' ? 'selected' : ''}>Selecciona</option>${values.map((value, index) => `<option value="${index}">${value}</option>`).join('')}</select>`;
  }

  function render() {
    const host = root.document.getElementById('pantalla-taller-gm');
    if (!host) return;
    const list = casos.filter(item => item.bid === state.bid);
    if (!list.some(item => item.id === state.caseId)) state.caseId = list[0].id;
    const item = current();
    const step = Math.min(level(), 2);
    const stage = item.stages[step];
    const solved = step === 0;
    host.innerHTML = `
      <div class="tgs-top"><div><p class="tgs-eyebrow">Taller práctico · Grado Medio</p><h1>${escape(item.title)}</h1></div><button type="button" class="tgs-quiet" id="tgs-back">Volver a asignatura</button></div>
      <div class="tgs-subjects" role="group" aria-label="Asignaturas">${CONFIGURACION_CURSO.filter(block => casos.some(entry => entry.bid === block.bloque)).map(block => `<button type="button" data-bid="${block.bloque}" class="${block.bloque === state.bid ? 'active' : ''}">${escape(block.titulo_boton)}</button>`).join('')}</div>
      <div class="tgs-layout"><nav class="tgs-cases" aria-label="Prácticas de la asignatura">${list.map(entry => `<button type="button" data-case="${entry.id}" class="${entry.id === item.id ? 'active' : ''}"><strong>${escape(entry.title)}</strong><span>${Number(progress[entry.id]) >= 3 ? 'Completada' : `${Math.min(Number(progress[entry.id]) || 0, 2)}/3 fases`}</span></button>`).join('')}</nav>
      <section class="tgs-work"><div class="tgs-phases">${fases.map((label, index) => `<span class="${index === step ? 'active' : ''} ${index < step || level() === 3 ? 'done' : ''}">${index + 1}. ${label}</span>`).join('')}</div>
      ${item.source ? `<div class="tgs-source"><span>${escape(item.source.label)} · pág. ${item.source.page}</span><button type="button" id="tgs-source">Ver PDF del tema</button></div>` : ''}
      <h2>${escape(stage.enunciado)}</h2>${stage.visual ? renderVisual(stage.visual) : ''}
      ${solved || level() === 3 ? `<div class="tgs-solution"><strong>Procedimiento</strong><ol>${stage.checks.map(check => `<li>${check.options[check.answer]}</li>`).join('')}</ol><strong>Resultado</strong><p>${escape(stage.solution)}</p></div>` : renderForm(stage, step)}
      ${solved ? '<button type="button" class="tgs-primary" id="tgs-next">Pasar a la práctica con pistas</button>' : ''}
      ${level() === 3 ? '<p class="tgs-complete">Práctica completada. Puedes repetirla o elegir otra.</p><button type="button" class="tgs-quiet" id="tgs-restart">Repetir práctica</button>' : ''}
      </section></div>`;
    const tabs = host.querySelector('.tgs-subjects');
    const activeTab = tabs.querySelector('button.active');
    const activeLeft = activeTab.offsetLeft - tabs.offsetLeft;
    if (activeLeft < tabs.scrollLeft || activeLeft + activeTab.clientWidth > tabs.scrollLeft + tabs.clientWidth) {
      tabs.scrollLeft = activeLeft - 16;
    }
    host.querySelector('#tgs-back').addEventListener('click', () => { state.bid = current().bid; filtrarBloque(state.bid); mostrarPantalla('pantalla-inicio'); });
    host.querySelectorAll('[data-bid]').forEach(button => button.addEventListener('click', () => {
      state.bid = button.dataset.bid; state.caseId = casos.find(entry => entry.bid === state.bid).id; state.attempts = 0; render();
    }));
    host.querySelectorAll('[data-case]').forEach(button => button.addEventListener('click', () => { state.caseId = button.dataset.case; state.attempts = 0; render(); }));
    host.querySelector('#tgs-source')?.addEventListener('click', () => abrirPdfTema(item.bid, item.source.idx, item.source.page, { projectOnly: true }));
    host.querySelector('#tgs-next')?.addEventListener('click', () => { save(item.id, 1); state.attempts = 0; render(); });
    host.querySelector('#tgs-restart')?.addEventListener('click', () => { save(item.id, 0); state.attempts = 0; render(); });
    host.querySelector('#tgs-form')?.addEventListener('submit', event => { event.preventDefault(); correct(event.currentTarget, stage, step); });
    host.querySelector('#tgs-advance')?.addEventListener('click', () => { save(item.id, step + 1); state.attempts = 0; render(); });
  }

  function renderVisual(visual) {
    if (typeof visual === 'string') {
      return `<div class="tgs-diagram" role="img" aria-label="Esquema: ${escape(visual)}">${visual.split('→').map((part, index) => `${index ? '<span class="tgs-connector" aria-hidden="true">→</span>' : ''}<span class="tgs-node">${escape(part.trim())}</span>`).join('')}</div>`;
    }
    const offset = 424.5 + visual.row * 83.1;
    return `<div class="tgs-symbol-frame"><span>Fragmento del anexo · pág. ${visual.page}</span><div class="tgs-symbol page-${visual.page}" style="background-position: -231px -${offset}px" role="img" aria-label="Símbolo eléctrico para identificar"></div></div>`;
  }

  function renderForm(stage, step) {
    const result = stage.response;
    return `<form id="tgs-form" novalidate><p class="tgs-section-label">Procedimiento</p>
      ${stage.checks.map((check, index) => `<label class="tgs-field"><span>${escape(check.label)}</span>${select(`check-${index}`, check.options)}</label>`).join('')}
      <p class="tgs-section-label">Resultado${result.kind === 'number' ? ' y unidades' : ''}</p><label class="tgs-field"><span>${escape(result.label)}</span>${result.kind === 'number' ? `<div class="tgs-number"><input name="result" type="text" inputmode="decimal" autocomplete="off" placeholder="Valor" aria-label="Valor numérico">${select('unit', result.units)}</div>` : select('result', result.options)}</label>
      ${step === 1 ? `<details class="tgs-hint"><summary>Ver pista</summary><p>${escape(stage.hint)}</p></details>` : ''}
      <div id="tgs-feedback" aria-live="polite"></div><button type="submit" class="tgs-primary">Corregir ejercicio</button><button type="button" class="tgs-primary tgs-next" id="tgs-advance" hidden>${step === 1 ? 'Pasar al ejercicio independiente' : 'Terminar práctica'}</button>
    </form>`;
  }

  function correct(form, stage, step) {
    const values = {
      checks: stage.checks.map((_, index) => form.elements[`check-${index}`].value),
      result: form.elements.result.value,
      unit: stage.response.kind === 'number' && form.elements.unit.value !== ''
        ? stage.response.units[Number(form.elements.unit.value)] : null
    };
    const result = evaluar(stage, values);
    state.attempts += 1;
    const feedback = form.querySelector('#tgs-feedback');
    const lines = result.checks.map((correct, index) => `<li class="${correct ? 'ok' : 'bad'}">${escape(stage.checks[index].label)}: ${correct ? 'correcto' : 'revisa la elección'}</li>`);
    lines.push(`<li class="${result.resultCorrect ? 'ok' : 'bad'}">Resultado: ${result.resultCorrect ? 'correcto' : 'revisa el cálculo o la elección'}</li>`);
    if (stage.response.kind === 'number') lines.push(`<li class="${result.unitCorrect ? 'ok' : 'bad'}">Unidad: ${result.unitCorrect ? 'correcta' : `debe ser ${escape(stage.response.unit)}`}</li>`);
    feedback.innerHTML = `<div class="tgs-feedback ${result.allCorrect ? 'success' : 'retry'}"><strong>${result.allCorrect ? 'Bien resuelto' : 'Aún hay pasos por revisar'}</strong><ul>${lines.join('')}</ul>${!result.allCorrect && state.attempts >= 2 ? `<p>${escape(stage.solution)}</p>` : ''}</div>`;
    if (result.allCorrect) {
      form.querySelector('[type="submit"]').hidden = true;
      form.querySelector('#tgs-advance').hidden = false;
    }
  }

  root.abrirTallerGM = (bid, caseId) => {
    state.bid = casos.some(item => item.bid === bid) ? bid : 'pestana5b';
    state.caseId = casos.some(item => item.bid === state.bid && item.id === caseId) ? caseId : casos.find(item => item.bid === state.bid).id;
    state.attempts = 0;
    mostrarPantalla('pantalla-taller-gm');
    render();
  };
})(typeof window !== 'undefined' ? window : globalThis);
