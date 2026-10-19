const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const handler = require('../api/preguntas-subrayado');
const index = require('../apuntes/tutor-index.json');

const doc = index.documents.find(item => item.id === 'pestana8:2');
const fragment = 'Un imán ofrece la propiedad de atracción de cuerpos magnéticos, sin embargo, esta propiedad no se distribuye uniformemente sobre el mismo, sino que su máxima fuerza de atracción se sitúa en los extremos y en el centro por el contrario es casi nula.';

function response() {
  return { code: 0, body: null, setHeader() {}, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
}

test('solo acepta un subrayado asociado a la página real del tema', () => {
  assert.equal(doc.pages.some(page => page.number === 4), true);
  assert.ok(handler.validateInput({ bid: doc.bid, idx: doc.idx, pagina: 4, fragmento: fragment }));
  assert.equal(handler.validateInput({ bid: doc.bid, idx: doc.idx, pagina: 400, fragmento: fragment }), null);
  assert.equal(handler.validateInput({ bid: doc.bid, idx: doc.idx, pagina: 4, fragmento: 'Un texto ajeno al PDF con palabras inventadas sin relación alguna.' }), null);
});

test('la primera fase valida pregunta y correcta; la segunda exige tres incorrectas distintas', () => {
  const good = { texto: '¿Dónde es máxima la atracción de un imán?', correctaTexto: 'En los extremos', explicacion: 'El fragmento lo dice.' };
  assert.equal(handler.validateQuestions([good]).length, 1);
  assert.equal(handler.validateQuestions([{ ...good, correctaTexto: '' }]).length, 0);
  assert.deepEqual(handler.validateDistractors({ incorrectas: ['En el centro', 'En toda la superficie', 'En ningún punto'] }, good.correctaTexto), ['En el centro', 'En toda la superficie', 'En ningún punto']);
  assert.equal(handler.validateDistractors({ incorrectas: ['En el centro', 'En el centro', 'En ningún punto'] }, good.correctaTexto), null);
  assert.equal(handler.validateDistractors({ incorrectas: ['En los extremos', 'En el centro', 'En ningún punto'] }, good.correctaTexto), null);
});

test('la generación propone preguntas sin guardarlas hasta que el alumno confirme', async () => {
  const oldFetch = global.fetch;
  const oldKey = process.env.Universae;
  process.env.Universae = 'test-only';
  global.fetch = async () => ({ ok: true, json: async () => ({ content: [{ type: 'text', text: JSON.stringify([
    { texto: '¿Dónde es máxima la atracción de un imán?', correctaTexto: 'En los extremos', explicacion: 'El fragmento sitúa la máxima atracción en los extremos.' }
  ]) }] }) });
  try {
    const res = response();
    await handler({ method: 'POST', body: { bid: doc.bid, idx: doc.idx, pagina: 4, fragmento: fragment } }, res);
    assert.equal(res.code, 200);
    assert.equal(res.body.preguntas.length, 1);
    assert.equal(Object.hasOwn(res.body.preguntas[0], 'opciones'), false);
    assert.deepEqual(res.body.fuente, { bid: doc.bid, idx: doc.idx, pagina: 4 });
    assert.equal(Object.hasOwn(res.body.preguntas[0], 'id'), false);
  } finally {
    global.fetch = oldFetch;
    if (oldKey === undefined) delete process.env.Universae; else process.env.Universae = oldKey;
  }
});

test('las incorrectas se solicitan después de aprobar pregunta y respuesta', async () => {
  const oldFetch = global.fetch;
  const oldKey = process.env.Universae;
  process.env.Universae = 'test-only';
  let request;
  global.fetch = async (_url, options) => {
    request = JSON.parse(options.body);
    return { ok: true, json: async () => ({ content: [{ type: 'text', text: JSON.stringify({ incorrectas: ['En el centro', 'En toda la superficie', 'En ningún punto'] }) }] }) };
  };
  try {
    const res = response();
    await handler({ method: 'POST', body: { fase: 'incorrectas', bid: doc.bid, idx: doc.idx, pagina: 4,
      fragmento: fragment, texto: '¿Dónde es máxima la atracción de un imán?', correctaTexto: 'En los extremos' } }, res);
    assert.equal(res.code, 200);
    assert.equal(res.body.incorrectas.length, 3);
    assert.match(request.messages[0].content, /respuestaCorrectaAprobada/);
  } finally {
    global.fetch = oldFetch;
    if (oldKey === undefined) delete process.env.Universae; else process.env.Universae = oldKey;
  }
});

test('una pregunta confirmada entra al banco del tema con su página y sin duplicar', () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'motor.js'), 'utf8');
  const fn = source.match(/function agregarPreguntaSubrayado\([\s\S]*?\n\}/)?.[0];
  assert.ok(fn);
  const storage = new Map();
  const context = vm.createContext({
    CONFIGURACION_CURSO: [{ bloque: doc.bid, trimestre: 'T3', asignaturas: Array.from({ length: 3 }, (_, idx) => ({ nombre: idx === 2 ? doc.topic : `U${idx}`, data: [] })) }],
    PDF_T3_URLS: { [doc.bid]: { 2: doc.url } },
    localStorage: { getItem: key => storage.get(key) || null, setItem: (key, value) => storage.set(key, value) },
    preguntasIAStorage: [], guardarPreguntasIA() { storage.set('mastertest_ia_preguntas', JSON.stringify(context.preguntasIAStorage)); },
    window: {}, Date, Math, Set, JSON,
  });
  vm.runInContext(fn, context);
  const input = { bid: doc.bid, idx: doc.idx, page: 4, fragment, texto: '¿Dónde es máxima la atracción de un imán?', opciones: ['En los extremos', 'En el centro', 'En toda la superficie', 'En ningún punto'], correctaTexto: 'En los extremos' };
  assert.equal(vm.runInContext(`agregarPreguntaSubrayado(${JSON.stringify(input)}).ok`, context), true);
  const saved = JSON.parse(storage.get('mastertest_ia_preguntas'));
  assert.equal(saved[0].tema, doc.topic);
  assert.equal(saved[0].fuentePdf.pagina, 4);
  assert.equal(saved[0].origen, 'ia');
  assert.equal(vm.runInContext(`agregarPreguntaSubrayado(${JSON.stringify(input)}).ok`, context), false);
});

test('al confirmar refresca la tarjeta del tema sin esperar a recargar', () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'motor.js'), 'utf8');
  const refresh = source.match(/function actualizarPreguntasIAStorageGM\([\s\S]*?\n\}/)?.[0];
  const add = source.match(/function agregarPreguntaSubrayado\([\s\S]*?\n\}/)?.[0];
  assert.ok(refresh && add);
  const storage = new Map();
  const calls = [];
  const context = vm.createContext({
    CONFIGURACION_CURSO: [{ bloque: doc.bid, trimestre: 'T3', asignaturas: Array.from({ length: 3 }, (_, idx) => ({ nombre: idx === 2 ? doc.topic : `U${idx}`, data: [] })) }],
    PDF_T3_URLS: { [doc.bid]: { 2: doc.url } },
    localStorage: { getItem: key => storage.get(key) || null, setItem: (key, value) => storage.set(key, value) },
    preguntasIAStorage: [], guardarPreguntasIA() { storage.set('mastertest_ia_preguntas', JSON.stringify(context.preguntasIAStorage)); },
    window: { currentBid: doc.bid }, filtrarBloque: (...args) => calls.push(args), Date, Math, Set, JSON,
  });
  vm.runInContext(`${refresh}\nwindow.actualizarPreguntasIAStorageGM = actualizarPreguntasIAStorageGM;\n${add}`, context);
  const input = { bid: doc.bid, idx: doc.idx, page: 4, fragment, texto: '¿Dónde se concentra la fuerza de atracción del imán?', opciones: ['En los extremos', 'En el centro', 'En toda la superficie', 'En ningún punto'], correctaTexto: 'En los extremos' };
  assert.equal(vm.runInContext(`agregarPreguntaSubrayado(${JSON.stringify(input)}).ok`, context), true);
  assert.equal(context.preguntasIAStorage.length, 1);
  assert.deepEqual(calls, [[doc.bid, true]]);
});

test('una segunda tanda evita preguntas existentes sin eliminar las ya propuestas', async () => {
  const oldFetch = global.fetch;
  const oldKey = process.env.Universae;
  process.env.Universae = 'test-only';
  let request;
  global.fetch = async (_, options) => {
    request = JSON.parse(options.body);
    return { ok: true, json: async () => ({ content: [{ type: 'text', text: JSON.stringify([
      { texto: '¿Dónde es máxima la atracción de un imán?', correctaTexto: 'En los extremos' },
      { texto: '¿Qué ocurre con la atracción en el centro del imán?', correctaTexto: 'Es casi nula' }
    ]) }] }) };
  };
  try {
    const res = response();
    await handler({ method: 'POST', body: { bid: doc.bid, idx: doc.idx, pagina: 4,
      fragmento: fragment, excluir: ['¿Dónde es máxima la atracción de un imán?'] } }, res);
    assert.equal(res.code, 200);
    assert.deepEqual(res.body.preguntas.map(question => question.texto), ['¿Qué ocurre con la atracción en el centro del imán?']);
    assert.deepEqual(request.messages[0].content.includes('preguntasExistentes'), true);
    const exhausted = response();
    await handler({ method: 'POST', body: { bid: doc.bid, idx: doc.idx, pagina: 4,
      fragmento: fragment, excluir: ['¿Dónde es máxima la atracción de un imán?', '¿Qué ocurre con la atracción en el centro del imán?'] } }, exhausted);
    assert.equal(exhausted.code, 200);
    assert.deepEqual(exhausted.body.preguntas, []);
  } finally {
    global.fetch = oldFetch;
    if (oldKey === undefined) delete process.env.Universae; else process.env.Universae = oldKey;
  }
});
