const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

test('el test real de Máquinas U1 conserva las diez respuestas oficiales y los bancos anteriores', () => {
  const context = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data-t3-maquinas-electricas-oficial.js'), 'utf8'), context);
  const official = vm.runInContext('TEMA_MAQUINAS_U1_LMS_20261013', context);
  const topic = vm.runInContext('TEMA_MAQUINAS_U1_DATA', context);
  const semester = vm.runInContext('EXAMEN_SEMESTRAL_MAQUINAS_DATA', context);
  assert.equal(official.length, 10);
  assert.equal(topic.length, 30);
  assert.equal(semester.length, 40);
  assert.equal(new Set(Array.from(topic, question => question.id)).size, 30);
  assert.ok(topic.some(question => question.id === 800101));
  assert.ok(topic.slice(0, 10).every(question => question.tema.includes('TEST OFICIAL LMS')));
  assert.ok(topic.slice(10).every(question => question.tema.includes('PRÁCTICA DE APUNTES')));
  assert.ok(official.every(question => question.opciones.length === 4 && question.opciones.includes(question.correctaTexto)));
  assert.equal(official[8].correctaTexto, 'Se usa en el secado de los bobinados y de los barnices aplicados en ellos.');
});

test('las diez preguntas LMS de U2 indican que sus claves proceden del PDF', () => {
  const context = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data-t3-maquinas-electricas-oficial.js'), 'utf8'), context);
  const questions = vm.runInContext('TEMA_MAQUINAS_U2_LMS_PENDIENTE', context);
  const topic = vm.runInContext('TEMA_MAQUINAS_U2_DATA', context);
  assert.equal(questions.length, 10);
  assert.equal(topic.length, 30);
  assert.equal(new Set(Array.from(topic, question => question.id)).size, 30);
  assert.ok(topic.some(question => question.id === 800201));
  assert.ok(questions.every(question => question.opciones.length === 4 && question.opciones.includes(question.correctaTexto)));
  assert.ok(questions.every(question => question.explicacion.includes('página') && question.explicacion.includes('pendiente de confirmar')));
  assert.equal(questions[2].correctaTexto, '1 V');
});
