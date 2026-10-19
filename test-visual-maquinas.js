/* Tests visuales de Máquinas Eléctricas: figuras extraídas de los PDF U3 y U4. */
(() => {
  const u3 = {
    title: '🔎 Símbolos de máquinas eléctricas',
    intro: 'Unidad 3 · Reconoce los símbolos originales de las páginas 5, 7 y 8 del PDF.',
    base: 'assets/simbolos-maquinas-u3/',
    key: 'universae_gm_u3_simbolos_progreso_v1',
    pdfIndex: 3,
    levels: [
      { name: '1 · Fundamentos', questions: [
        ['conductor-proteccion', 5, 'Conductor de protección (PE)', ['Conductor de protección (PE)', 'Conductor neutro (N)', 'Conductor de potencia', 'Línea trifásica']],
        ['fusible', 5, 'Cortacircuito fusible', ['Interruptor diferencial', 'Cortacircuito fusible', 'Relé térmico', 'Pararrayos']],
        ['contacto-na', 7, 'Contacto abierto NA', ['Contacto cerrado NC', 'Interruptor', 'Contacto abierto NA', 'Contacto conmutado']],
        ['bobina-general', 7, 'Bobina en general', ['Motor de c.c.', 'Bobina en general', 'Fusible', 'Transformador de tensión']],
        ['motor-trifasico', 8, 'Motor asíncrono trifásico de rotor en cortocircuito', ['Motor de c.c.', 'Generador de c.c.', 'Motor monofásico', 'Motor asíncrono trifásico de rotor en cortocircuito']]
      ] },
      { name: '2 · Diferenciar', questions: [
        ['contacto-nc', 7, 'Contacto cerrado NC', ['Contacto cerrado NC', 'Contacto abierto NA', 'Contacto conmutado', 'Pulsador abierto en reposo']],
        ['linea-trifasica', 5, 'Conductores, línea trifásica', ['Línea bipolar unifilar', 'Conductores, línea trifásica', 'Conductores trenzados', 'Conductor apantallado']],
        ['contacto-conmutado', 7, 'Contacto conmutado', ['Contacto cerrado NC', 'Contacto abierto con solape', 'Contacto conmutado', 'Interruptor']],
        ['transformador-tension', 8, 'Transformador de tensión', ['Transformador de intensidad', 'Motor universal', 'Transformador de tensión', 'Generador de c.a.']],
        ['motor-cc', 8, 'Motor de corriente continua', ['Generador de corriente continua', 'Motor trifásico', 'Motor de corriente continua', 'Motor universal']]
      ] },
      { name: '3 · Avanzado', questions: [
        ['contacto-temporizado-apertura', 7, 'Contacto temporizado con retardo a la apertura', ['Contacto temporizado con retardo a la apertura', 'Contacto temporizado con retardo al cierre', 'Contacto abierto con solape', 'Pulsador cerrado en reposo']],
        ['bobina-temporizada', 7, 'Bobina con retardo al accionamiento', ['Bobina de relé de remanencia', 'Bobina con retardo al accionamiento', 'Bobina de relé polarizado', 'Bobina en general']],
        ['motor-rotor-bobinado', 8, 'Motor asíncrono trifásico con rotor bobinado', ['Motor asíncrono trifásico de rotor en cortocircuito', 'Motor monofásico de c.a.', 'Motor asíncrono trifásico con rotor bobinado', 'Generador de c.a.']],
        ['diferencial', 5, 'Interruptor diferencial bipolar', ['Interruptor magnetotérmico bipolar', 'Relé de máxima intensidad', 'Interruptor diferencial bipolar', 'Cortacircuito fusible']],
        ['sirena', 8, 'Sirena', ['Timbre', 'Zumbador', 'Bocina', 'Sirena']]
      ] }
    ]
  };

  const u4 = {
    title: '⚡ Símbolos y esquemas de transformadores',
    intro: 'Unidad 4 · Símbolos, partes y ábacos originales de los apuntes.',
    base: 'assets/simbolos-maquinas-u4/',
    key: 'universae_gm_u4_visuales_progreso_v1',
    pdfIndex: 4,
    levels: [
      { name: '1 · Símbolos', questions: [
        ['transformador-tension', 8, 'Transformador de tensión', ['Transformador de tensión', 'Autotransformador monofásico', 'Motor monofásico', 'Transformador de intensidad']],
        ['transformador-separado', 8, 'Transformador monofásico con devanados separados', ['Autotransformador monofásico', 'Transformador monofásico con devanados separados', 'Transformador trifásico', 'Generador de c.a.']],
        ['transformador-trifasico', 8, 'Transformador de tensión trifásico', ['Transformador monofásico', 'Transformador de tensión trifásico', 'Autotransformador', 'Motor trifásico']],
        ['transformador-estrella-triangulo', 8, 'Transformador trifásico estrella / triángulo', ['Transformador trifásico estrella / estrella', 'Transformador trifásico triángulo / triángulo', 'Transformador trifásico estrella / triángulo', 'Autotransformador trifásico']],
        ['autotransformador', 8, 'Autotransformador monofásico', ['Transformador monofásico con devanados separados', 'Transformador de intensidad', 'Autotransformador monofásico', 'Transformador trifásico']]
      ] },
      { name: '2 · Construcción', questions: [
        ['partes-transformador', 4, 'Devanado primario', ['Devanado primario', 'Devanado secundario', 'Núcleo magnético', 'Cuba de aceite'], '¿Qué devanado recibe la energía eléctrica de la red?'],
        ['nucleo-acorazado', 5, 'Núcleo acorazado', ['Núcleo toroidal', 'Núcleo acorazado', 'Núcleo de aire', 'Rotor bobinado'], '¿Qué tipo de núcleo muestra el dibujo?'],
        ['chapas-acorazado', 5, 'Chapas E-I y E-E', ['Chapas E-I y E-E', 'Chapas circulares macizas', 'Láminas de cobre', 'Placas de aluminio'], '¿Qué formas de chapa se muestran?'],
        ['transformador-aceite', 6, 'Refrigeración en baño de aceite', ['Refrigeración solo por aire', 'Refrigeración en baño de aceite', 'Ventilación del rotor', 'Refrigeración por agua'], '¿Qué tipo de refrigeración corresponde a este transformador?'],
        ['autotransformador-foto', 8, 'Autotransformador', ['Transformador de medida', 'Autotransformador', 'Motor universal', 'Generador de c.c.'], '¿Qué máquina muestra la fotografía?']
      ] },
      { name: '3 · Interpretar ábacos', questions: [
        ['abaco-seccion', 16, '8 cm²', ['4 cm²', '6 cm²', '8 cm²', '12 cm²'], 'Para 60 VA a 50 Hz, ¿qué sección de núcleo se lee?', true],
        ['abaco-espiras', 17, '5,5 espiras por voltio', ['3 espiras por voltio', '5,5 espiras por voltio', '8 espiras por voltio', '10 espiras por voltio'], 'Con 8 cm² y 1 T, ¿cuántas espiras por voltio se obtienen?', true],
        ['abaco-hilo-secundario', 18, '1 mm aproximadamente', ['0,35 mm aproximadamente', '0,5 mm aproximadamente', '1 mm aproximadamente', '2 mm aproximadamente'], 'Para 3 A en el secundario, ¿qué diámetro aproximado marca el ábaco?', true],
        ['abaco-hilo-primario', 18, '0,35 mm aproximadamente', ['0,1 mm aproximadamente', '0,35 mm aproximadamente', '1 mm aproximadamente', '3 mm aproximadamente'], 'Para 0,27 A en el primario, ¿qué diámetro aproximado marca el ábaco?', true],
        ['transformador-estrella-triangulo', 8, 'Estrella en primario y triángulo en secundario', ['Estrella en primario y triángulo en secundario', 'Triángulo en ambos devanados', 'Un solo devanado continuo', 'Dos devanados monofásicos'], '¿Qué conexiones muestran los signos dentro de los círculos?']
      ] }
    ]
  };

  // Se añaden después de los tres niveles históricos: sus resultados guardados
  // siguen apuntando al mismo número de nivel y a la misma clave local.
  const catalogue = window.MAQUINAS_U3_CATALOGO || [];
  catalogue.forEach((family, familyIndex) => {
    const size = Math.ceil(family.entries.length / Math.ceil(family.entries.length / 12));
    for (let offset = 0; offset < family.entries.length; offset += size) {
      const slice = family.entries.slice(offset, offset + size);
      const part = family.entries.length > size ? ` · parte ${Math.floor(offset / size) + 1}` : '';
      u3.levels.push({ name: `${familyIndex + 4} · ${family.name}${part}`, questions: slice.map(([slug, page, answer], index) => {
        const distractors = [];
        for (let step = 1; distractors.length < 3 && step < family.entries.length; step++) {
          const candidate = family.entries[(offset + index + step) % family.entries.length][2];
          if (candidate !== answer && !distractors.includes(candidate)) distractors.push(candidate);
        }
        return [`assets/simbolos-maquinas-u3-completo/${slug}`, page, answer, [answer, ...distractors]];
      }) });
    }
  });
  u3.intro = 'Unidad 3 · Todas las tablas del PDF en niveles progresivos. Estudia una familia y luego reconoce sus figuras.';

  let course = u3, level = 0, index = 0, hits = 0, answered = false, activeQuestions = [], answers = {};
  const root = () => document.getElementById('pantalla-simbolos-maquinas');
  const imageUrl = slug => `${slug.includes('/') ? slug : course.base + slug}.png`;
  const shuffle = values => {
    const copy = [...values];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  const progress = () => {
    try { return JSON.parse(localStorage.getItem(course.key) || '{}'); } catch { return {}; }
  };
  function saveResult() {
    const data = progress();
    data[level] = { best: Math.max(data[level]?.best || 0, hits), last: hits };
    data.items ||= {};
    Object.entries(answers).forEach(([slug, right]) => {
      const old = data.items[slug] || { seen: 0, correct: 0, streak: 0 };
      data.items[slug] = { seen: old.seen + 1, correct: old.correct + (right ? 1 : 0), streak: right ? Math.min(2, old.streak + 1) : 0 };
    });
    localStorage.setItem(course.key, JSON.stringify(data));
  }
  function shell(content) {
    root().innerHTML = `<div class="symbols-head"><div><h1>${course.title}</h1><p>${course.intro}</p></div><button type="button" class="btn-outline" onclick="volverAlMenu()">⬅ Volver</button></div>${content}`;
    mostrarPantalla('pantalla-simbolos-maquinas');
  }
  function home() {
    const data = progress();
    shell(`<p>Estudia cada familia, haz el test y vuelve a practicar las figuras que aún no dominas. Para avanzar necesitas un 80 % de aciertos.</p><div class="symbols-levels">${course.levels.map((item, i) => {
      const prev = course.levels[i - 1];
      const unlocked = !i || Boolean(data[i]) || (course === u4 ? Boolean(data[i - 1]) : (data[i - 1]?.best || 0) >= Math.ceil(prev.questions.length * .8));
      const mastered = item.questions.filter(([slug]) => (data.items?.[slug]?.streak || 0) >= 2).length;
      return `<div class="symbols-level"><strong>${item.name}</strong><span>${item.questions.length} figuras · mejor: ${data[i]?.best ?? '—'}/${item.questions.length} · memorizadas: ${mastered}/${item.questions.length}</span><div class="symbols-level-actions"><button type="button" class="btn-outline" data-study="${i}">Estudiar</button><button type="button" class="btn-orange" data-level="${i}" ${unlocked ? '' : 'disabled'}>${unlocked ? 'Hacer test' : 'Alcanza el 80 % anterior'}</button></div></div>`;
    }).join('')}</div><p class="symbols-note">Una figura se marca como memorizada tras acertarla en dos sesiones. El progreso de este apartado no modifica las dominadas ni el cuaderno de errores.</p>`);
    root().querySelectorAll('[data-level]').forEach(button => button.addEventListener('click', () => start(Number(button.dataset.level))));
    root().querySelectorAll('[data-study]').forEach(button => button.addEventListener('click', () => study(Number(button.dataset.study))));
  }
  function study(selected) {
    level = selected;
    const questions = course.levels[level].questions;
    const data = progress();
    const prev = course.levels[level - 1];
    const unlocked = !level || Boolean(data[level]) || (course === u4 ? Boolean(data[level - 1]) : (data[level - 1]?.best || 0) >= Math.ceil(prev.questions.length * .8));
    shell(`<div class="symbols-progress"><strong>${course.levels[level].name} · estudiar</strong><button type="button" class="btn-outline" id="symbols-home">Ver niveles</button></div><div class="symbols-study-grid">${questions.map(([slug, page, answer]) => `<article class="symbols-study-card"><img src="${imageUrl(slug)}" alt="Figura del PDF de la Unidad ${course.pdfIndex}" loading="lazy"><strong>${answer}</strong><span>PDF · página ${page}</span></article>`).join('')}</div><button type="button" class="btn-orange symbols-study-start" id="symbols-start" ${unlocked ? '' : 'disabled'}>${unlocked ? 'Hacer este test →' : 'Alcanza el 80 % del nivel anterior'}</button>`);
    root().querySelector('#symbols-home').addEventListener('click', home);
    if (unlocked) root().querySelector('#symbols-start').addEventListener('click', () => start(level));
  }
  function start(selected) {
    level = selected; index = 0; hits = 0; answers = {};
    const items = progress().items || {};
    const priority = slug => (items[slug]?.streak || 0) * 100 - ((items[slug]?.seen || 0) > (items[slug]?.correct || 0) ? 10 : 0);
    activeQuestions = [...course.levels[level].questions].sort((a, b) => priority(a[0]) - priority(b[0]));
    render();
  }
  function render() {
    answered = false;
    const [slug, page, correct, options, prompt, large] = activeQuestions[index];
    const count = activeQuestions.length;
    const choices = shuffle(options);
    shell(`<div class="symbols-progress"><strong>${course.levels[level].name}</strong><span>${index + 1} de ${count}</span></div><h2>${prompt || (course === u3 && slug.includes('/') ? '¿Qué elemento representa esta figura o letra?' : '¿Qué representa este símbolo?')}</h2><div class="symbols-image ${large ? 'symbols-image--large' : ''}"><img src="${imageUrl(slug)}" alt="Figura original del PDF de la Unidad ${course.pdfIndex}"></div><div class="symbols-options">${choices.map((option, i) => `<button type="button" data-option="${i}">${option}</button>`).join('')}</div><div id="symbols-feedback" class="symbols-feedback" role="status" aria-live="polite"></div><p class="symbols-source">Fuente: PDF de la Unidad ${course.pdfIndex}, página ${page}.</p>`);
    root().querySelectorAll('[data-option]').forEach(button => button.addEventListener('click', () => choose(button, correct, slug)));
  }
  function choose(button, correct, slug) {
    if (answered) return;
    answered = true;
    const isRight = button.textContent === correct;
    if (isRight) hits++;
    answers[slug] = isRight;
    root().querySelectorAll('[data-option]').forEach(option => {
      option.disabled = true;
      if (option.textContent === correct) option.classList.add('right');
      else if (option === button) option.classList.add('wrong');
    });
    const feedback = root().querySelector('#symbols-feedback');
    feedback.innerHTML = `<strong>${isRight ? 'Correcto' : `Era: ${correct}`}</strong><button type="button" class="btn-orange" id="symbols-next">${index === activeQuestions.length - 1 ? 'Ver resultado' : 'Siguiente figura →'}</button>`;
    feedback.querySelector('#symbols-next').addEventListener('click', next);
  }
  function next() {
    if (index < activeQuestions.length - 1) { index++; render(); return; }
    saveResult();
    const passed = hits >= Math.ceil(activeQuestions.length * .8);
    shell(`<div class="symbols-result"><h2>${course.levels[level].name} completado</h2><strong>${hits} de ${activeQuestions.length}</strong><p>${passed ? 'Buen resultado. Las figuras acertadas suman memoria cuando vuelvas a reconocerlas.' : 'Repasa esta familia y repite el test para avanzar.'}</p><div><button type="button" class="btn-outline" id="symbols-repeat">Repetir nivel</button>${level < course.levels.length - 1 && passed ? '<button type="button" class="btn-orange" id="symbols-advance">Siguiente nivel →</button>' : ''}<button type="button" class="btn-outline" id="symbols-home">Ver niveles</button></div></div>`);
    root().querySelector('#symbols-repeat').addEventListener('click', () => start(level));
    root().querySelector('#symbols-advance')?.addEventListener('click', () => start(level + 1));
    root().querySelector('#symbols-home').addEventListener('click', home);
  }
  window.abrirSimbolosMaquinasU3 = () => { course = u3; home(); };
  window.abrirSimbolosMaquinasU4 = () => { course = u4; home(); };
  window.MAQUINAS_VISUALES = { u3, u4 };
})();
