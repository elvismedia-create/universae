const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const question = { id: 101, texto: '¿Qué diferencia hay entre potencia activa y aparente?', correctaTexto: 'La activa se mide en W', explicacion: 'Potencia activa en W y aparente en VA.', conceptos_clave: ['potencia activa'] };
const related = { id: 102, texto: 'Calcula la potencia activa de un motor', correctaTexto: '150 W', explicacion: 'Potencia activa.' };
const unrelated = { id: 103, texto: '¿Qué es un interruptor?', correctaTexto: 'Un dispositivo' };
const blocks = [
  { bloque: 't3', trimestre: 'T3', titulo_boton: 'Máquinas', asignaturas: [{ nombre: 'U1', data: [question, related, unrelated] }] },
  { bloque: 't2', trimestre: 'T2', titulo_boton: 'Anterior', asignaturas: [{ nombre: 'U1', data: [question] }] }
];

function harness(initial = {}) {
  const storage = new Map(Object.entries(initial));
  const context = vm.createContext({
    CONFIGURACION_CURSO: blocks,
    window: {},
    localStorage: { getItem: key => storage.get(key) || null, setItem: (key, value) => storage.set(key, value) },
    crypto: { randomUUID: () => 'new-id' },
    document: { querySelectorAll: () => [] }
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'gm-estudio-personal.js'), 'utf8'), context);
  return { api: context.window.GM_ESTUDIO_PERSONAL, storage };
}

test('el cuaderno conserva los fallos anteriores y solo incorpora T3', () => {
  const { api, storage } = harness({ mastertest_fails: JSON.stringify([101]) });
  const old = api.errorItems();
  assert.equal(old.length, 1);
  assert.equal(old[0].bid, 't3');
  api.recordError(question, 'La aparente', 't3', 0);
  api.setCause(101, 't3', 0, 'concepto');
  const saved = JSON.parse(storage.get('universae_gm_cuaderno_errores_t3_v1'));
  assert.equal(saved[0].cause, 'concepto');
  assert.equal(saved[0].answer, 'La aparente');
  assert.equal(saved[0].count, 1);
  api.recordError(question, 'Otro fallo', 't2', 0);
  assert.equal(JSON.parse(storage.get('universae_gm_cuaderno_errores_t3_v1')).length, 1);
});

test('la práctica dirigida usa preguntas relacionadas del mismo tema', () => {
  const { api } = harness();
  const ids = Array.from(api.relatedQuestions('t3', 0, 'concepto', 101), q => q.id);
  assert.ok(ids.includes(101));
  assert.ok(ids.includes(102));
  assert.ok(!ids.includes(103));
  assert.equal(api.relatedQuestions('t2', 0, 'concepto', 101).length, 0);
});

test('una pregunta generada conserva fragmento y página sin alterar los subrayados', () => {
  const oldAnnotations = JSON.stringify({ 4: [{ type: 'highlight', rects: [{ x: 0.1, y: 0.2, width: 0.3, height: 0.05 }] }] });
  const { api, storage } = harness({ 'universae_pdf_annotations:t3:0': oldAnnotations });
  api.storeGeneratedQuestion('t3', 0, 4, 'Potencia activa en W', '¿En qué unidad se mide?');
  const saved = JSON.parse(storage.get('universae_gm_material_t3_v1'));
  assert.equal(saved[0].page, 4);
  assert.equal(saved[0].text, 'Potencia activa en W');
  assert.equal(storage.get('universae_pdf_annotations:t3:0'), oldAnnotations);
});

test('borrar un error lo quita de ambos bancos sin tocar el progreso ni otros fallos', () => {
  const progress = JSON.stringify({ U1: { dom: [999], stats: { 101: 2 } } });
  const academy = JSON.stringify({ 101: { pregunta: question, fallos: 2 }, 102: { pregunta: related, fallos: 1 } });
  const { api, storage } = harness({ mastertest_fails: JSON.stringify([101, 102]), academia_banco_fallos: academy, mastertest_db: progress });
  api.recordError(question, 'Respuesta incorrecta', 't3', 0);
  assert.equal(api.deleteError(101, 't3', 0), true);
  assert.deepEqual(JSON.parse(storage.get('mastertest_fails')), [102]);
  assert.equal(Object.hasOwn(JSON.parse(storage.get('academia_banco_fallos')), '101'), false);
  assert.equal(Object.hasOwn(JSON.parse(storage.get('academia_banco_fallos')), '102'), true);
  assert.equal(api.errorItems().some(item => item.questionId === 101), false);
  assert.equal(storage.get('mastertest_db'), progress);
  api.recordError(question, 'Nuevo fallo', 't3', 0);
  assert.equal(api.errorItems().some(item => item.questionId === 101), true);
});

test('un simulacro interrumpido solo lleva al cuaderno las respuestas incorrectas', () => {
  const attemptedWrong = { ...question, opciones: ['La aparente', question.correctaTexto] };
  const attemptedRight = { ...related, opciones: [related.correctaTexto, '150 VA'] };
  const unanswered = { ...unrelated, opciones: [unrelated.correctaTexto, 'Un generador'] };
  const preguntas = [attemptedWrong, attemptedRight, unanswered, ...Array.from({ length: 37 }, (_, i) => ({ ...unanswered, id: 200 + i }))];
  const history = JSON.stringify([{ preguntas, respuestas: { 0: 0, 1: 0 } }]);
  const bank = JSON.stringify({ 101: { pregunta: attemptedWrong, fallos: 1 }, 103: { pregunta: unanswered, fallos: 1 } });
  const { api, storage } = harness({ academia_historial: history, academia_banco_fallos: bank });
  assert.deepEqual(Array.from(api.errorItems(), item => item.questionId), [101]);
  assert.equal(storage.get('academia_banco_fallos'), bank);
  assert.equal(storage.get('academia_historial'), history);
});

test('borrar todo vacía solo el cuaderno y un nuevo fallo vuelve a aparecer', () => {
  const bank = JSON.stringify({ 101: { pregunta: question, fallos: 1 } });
  const fails = JSON.stringify([101, 102]);
  const progress = JSON.stringify({ U1: { dom: [101] } });
  const { api, storage } = harness({ mastertest_fails: fails, academia_banco_fallos: bank, mastertest_db: progress });
  api.recordError(question, 'La aparente', 't3', 0);
  assert.equal(api.clearAllErrors(), 2);
  assert.deepEqual(Array.from(api.errorItems()), []);
  assert.equal(storage.get('mastertest_fails'), fails);
  assert.equal(storage.get('academia_banco_fallos'), bank);
  assert.equal(storage.get('mastertest_db'), progress);
  api.recordError(question, 'Otra respuesta mala', 't3', 0);
  assert.deepEqual(Array.from(api.errorItems(), item => item.questionId), [101]);
});
