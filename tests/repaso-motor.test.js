const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const srs = require('../repaso-espaciado.js');

const question = {
  id: 410101,
  texto: 'Pregunta de prueba',
  opciones: ['Correcta', 'Incorrecta'],
  correctaTexto: 'Correcta',
  explicacion: 'Explicación'
};
const topic = { nombre: 'U1: Conceptos básicos', data: [question] };
const config = [{ bloque: 'pestana1', titulo_boton: 'Sistemas y circuitos', asignaturas: [topic] }];

function harness(initial = {}, course = config) {
  const storage = new Map(Object.entries(initial));
  const elements = new Map();
  const element = id => {
    if (!elements.has(id)) elements.set(id, { innerHTML: '', style: {}, setAttribute() {}, classList: { add() {}, remove() {} } });
    return elements.get(id);
  };
  const context = vm.createContext({
    RepasoEspaciado: srs,
    CONFIGURACION_CURSO: course,
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, String(value)),
      removeItem: key => storage.delete(key)
    },
    document: { querySelectorAll: () => [], getElementById: element },
    window: { AudioContext: class {}, scrollTo() {} },
    setTimeout() {},
    clearInterval() {},
    console: { log() {}, warn() {}, error() {} },
    alert() {},
    confirm: () => true
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'motor.js'), 'utf8'), context);
  return { context, storage, elements };
}

test('el test normal guarda fecha y exige dias distintos para dominar', () => {
  const { context, storage, elements } = harness();
  context.jugar('carrera', 0, 'pestana1');
  assert.ok(elements.get('pantalla-test').innerHTML.includes('Pregunta de prueba'));
  const correctIndex = vm.runInContext('preguntasJuego[0].opciones.indexOf("Correcta")', context);
  context.clickOpcion(correctIndex);
  assert.ok(elements.get('pantalla-test').innerHTML.includes('Lo sabía'));
  context.registrarConfianza('sabia');
  let state = JSON.parse(storage.get('mastertest_db'))[topic.nombre];
  assert.equal(state.srs[question.id].streak, 1);
  assert.equal(state.dom.length, 0);
  assert.ok(elements.get('pantalla-resultados').innerHTML.includes('Próximo repaso'));

  context.jugar('carrera', 0, 'pestana1');
  context.clickOpcion(vm.runInContext('preguntasJuego[0].opciones.indexOf("Correcta")', context));
  context.registrarConfianza('sabia');
  state = JSON.parse(storage.get('mastertest_db'))[topic.nombre];
  assert.equal(state.srs[question.id].streak, 1);
  assert.equal(state.dom.length, 0);
});

test('el modo rápido domina con un solo acierto seguro', () => {
  const { context, storage } = harness();
  context.toggleTurbo();
  assert.equal(storage.get('mastertest_turbo'), 'true');
  context.jugar('carrera', 0, 'pestana1');
  context.clickOpcion(vm.runInContext('preguntasJuego[0].opciones.indexOf("Correcta")', context));
  context.registrarConfianza('sabia');
  let state = JSON.parse(storage.get('mastertest_db'))[topic.nombre];
  assert.equal(state.srs[question.id].streak, 1);
  assert.equal(state.srs[question.id].mastered, true);
  assert.deepEqual(state.dom, [question.id]);
});

test('el modo rápido no domina un acierto sin valoración', () => {
  const { context, storage } = harness({ mastertest_turbo: 'true' });
  context.jugar('carrera', 0, 'pestana1');
  context.clickOpcion(vm.runInContext('preguntasJuego[0].opciones.indexOf("Correcta")', context));
  context.siguiente();
  const state = JSON.parse(storage.get('mastertest_db'))[topic.nombre];
  assert.equal(state.srs[question.id].confidence, 'duda');
  assert.equal(state.srs[question.id].mastered, false);
  assert.deepEqual(state.dom, []);
});

test('el modo lento exige tres repasos seguros y las dudas no dominan', () => {
  const previous = { streak: 2, mastered: false, dueDate: srs.dayKey(), lastReviewDate: srs.addDays(srs.dayKey(), -1), confidence: 'sabia' };
  const old = { [topic.nombre]: { active: [question.id], dom: [], master_index: 1, stats: {}, srs: { [question.id]: previous } } };
  const { context, storage } = harness({ mastertest_db: JSON.stringify(old) });
  context.jugar('carrera', 0, 'pestana1');
  context.clickOpcion(vm.runInContext('preguntasJuego[0].opciones.indexOf("Correcta")', context));
  context.registrarConfianza('sabia');
  let state = JSON.parse(storage.get('mastertest_db'))[topic.nombre];
  assert.equal(state.srs[question.id].streak, 3);
  assert.equal(state.srs[question.id].mastered, true);
  assert.deepEqual(state.dom, [question.id]);
  context.jugar('carrera', 0, 'pestana1');
  context.clickOpcion(vm.runInContext('preguntasJuego[0].opciones.indexOf("Correcta")', context));
  context.registrarConfianza('duda');
  state = JSON.parse(storage.get('mastertest_db'))[topic.nombre];
  assert.equal(state.srs[question.id].mastered, false);
  assert.deepEqual(state.dom, []);
});

test('las preguntas antiguas dominadas aparecen en el repaso de hoy', () => {
  const old = { [topic.nombre]: { active: [], dom: [question.id], master_index: 1, stats: {} } };
  const { context, storage } = harness({ mastertest_db: JSON.stringify(old) });
  assert.equal(context.contarRepasosTema(topic, old[topic.nombre]), 1);
  context.jugar('repaso_espaciado', 0, 'pestana1');
  assert.equal(vm.runInContext('preguntasJuego.length', context), 1);
  const migrated = JSON.parse(storage.get('mastertest_db'))[topic.nombre];
  assert.equal(migrated.dom.length, 1);
  assert.equal(migrated.srs[question.id].streak, 3);
});

test('el acceso al repaso de hoy muestra solo preguntas vencidas de T3', () => {
  const old = { [topic.nombre]: { active: [], dom: [question.id], master_index: 1, stats: {} } };
  const previous = { nombre: 'U1: Trimestre anterior', data: [{ ...question, id: 810101 }] };
  old[previous.nombre] = { active: [], dom: [810101], master_index: 1, stats: {} };
  const course = [
    { ...config[0], trimestre: 'T3', bloque: 'pestana5b' },
    { bloque: 'pestana1', trimestre: 'T2', titulo_boton: 'Anterior', asignaturas: [previous] }
  ];
  const { context } = harness({ mastertest_db: JSON.stringify(old) }, course);
  const due = context.listarRepasosDelDia();
  assert.equal(due.length, 1);
  assert.equal(due[0].bid, 'pestana5b');
  assert.equal(due[0].count, 1);
});

test('un acierto por descarte queda pendiente para manana', () => {
  const { context, storage } = harness();
  context.jugar('carrera', 0, 'pestana1');
  const correctIndex = vm.runInContext('preguntasJuego[0].opciones.indexOf("Correcta")', context);
  context.clickOpcion(correctIndex);
  context.registrarConfianza('descarte');
  const state = JSON.parse(storage.get('mastertest_db'))[topic.nombre];
  assert.equal(state.srs[question.id].streak, 0);
  assert.equal(state.srs[question.id].confidence, 'descarte');
  assert.equal(state.srs[question.id].dueDate, srs.addDays(srs.dayKey(), 1));
  assert.deepEqual(state.dom, []);
});

test('se puede continuar sin valorar y el acierto no cuenta como dominio', () => {
  const { context, storage, elements } = harness();
  context.jugar('carrera', 0, 'pestana1');
  const correctIndex = vm.runInContext('preguntasJuego[0].opciones.indexOf("Correcta")', context);
  context.clickOpcion(correctIndex);
  const questionHtml = elements.get('pantalla-test').innerHTML;
  assert.ok(questionHtml.includes('(opcional;'));
  assert.ok(questionHtml.includes('🧠'));
  assert.ok(questionHtml.includes('🤔'));
  assert.ok(questionHtml.includes('✂️'));
  context.siguiente();
  const state = JSON.parse(storage.get('mastertest_db'))[topic.nombre];
  assert.equal(state.srs[question.id].confidence, 'duda');
  assert.equal(state.srs[question.id].mastered, false);
  assert.equal(state.srs[question.id].dueDate, srs.addDays(srs.dayKey(), 1));
  assert.deepEqual(state.dom, []);
  assert.ok(elements.get('pantalla-resultados').innerHTML.includes('sin valorar'));
});

test('un fallo reinicia la racha y conserva la pregunta en errores', () => {
  const previous = srs.review(null, true, 'sabia', srs.addDays(srs.dayKey(), -1));
  const old = { [topic.nombre]: { active: [question.id], dom: [], master_index: 1, stats: {}, srs: { [question.id]: previous } } };
  const { context, storage } = harness({ mastertest_db: JSON.stringify(old) });
  context.jugar('repaso_espaciado', 0, 'pestana1');
  const wrongIndex = vm.runInContext('preguntasJuego[0].opciones.indexOf("Incorrecta")', context);
  context.clickOpcion(wrongIndex);
  context.finalizar();
  const state = JSON.parse(storage.get('mastertest_db'))[topic.nombre];
  assert.equal(state.srs[question.id].streak, 0);
  assert.equal(state.srs[question.id].confidence, 'fallo');
  assert.ok(JSON.parse(storage.get('mastertest_fails')).includes(question.id));
});

test('las preguntas de IA mantienen su dominio separado del progreso base', () => {
  const ai = { ...question, id: 999, origen: 'ia', tema: topic.nombre };
  const old = { [topic.nombre]: { active: [], dom: [ai.id], master_index: 1, stats: {} } };
  const { context, storage } = harness({
    mastertest_db: JSON.stringify(old),
    mastertest_ia_preguntas: JSON.stringify([ai]),
    mastertest_ia_dominadas: JSON.stringify({ [topic.nombre]: [ai.id] })
  });
  context.jugar('repaso_espaciado', 0, 'pestana1');
  const selectedId = vm.runInContext('preguntasJuego[0].id', context);
  assert.equal(selectedId, ai.id);
  const state = JSON.parse(storage.get('mastertest_db'))[topic.nombre];
  assert.deepEqual(state.dom, []);
  assert.equal(state.srs[ai.id].streak, 3);

  const correctIndex = vm.runInContext('preguntasJuego[0].opciones.indexOf("Correcta")', context);
  context.clickOpcion(correctIndex);
  context.registrarConfianza('sabia');
  const updated = JSON.parse(storage.get('mastertest_db'))[topic.nombre];
  assert.deepEqual(updated.dom, []);
  assert.equal(updated.srs[ai.id].streak, 4);
  assert.deepEqual(JSON.parse(storage.get('mastertest_ia_dominadas'))[topic.nombre], [ai.id]);
});

test('la sesion de fallos del plan solo usa errores del tema', () => {
  const { context } = harness({ mastertest_fails: JSON.stringify([question.id, 123456]) });
  context.jugar('plan_fallos', 0, 'pestana1');
  assert.equal(vm.runInContext('preguntasJuego.length', context), 1);
  assert.equal(vm.runInContext('preguntasJuego[0].id', context), question.id);
});

test('la sesion nueva del plan excluye preguntas ya trabajadas', () => {
  const next = { ...question, id: 410102, texto: 'Pregunta nueva' };
  const course = [{ ...config[0], asignaturas: [{ ...topic, data: [question, next] }] }];
  const old = { [topic.nombre]: { active: [question.id], dom: [], master_index: 1, stats: {}, srs: {
    [question.id]: { streak: 1, mastered: false, dueDate: srs.dayKey() }
  } } };
  const { context } = harness({ mastertest_db: JSON.stringify(old) }, course);
  context.jugar('plan_nuevo', 0, 'pestana1');
  assert.equal(vm.runInContext('preguntasJuego.length', context), 1);
  assert.equal(vm.runInContext('preguntasJuego[0].id', context), next.id);
});
