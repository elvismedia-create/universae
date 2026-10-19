const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

test('U4 incorpora las diez respuestas del LMS y conserva las veinte preguntas anteriores', () => {
  const context = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data-t3-maquinas-electricas-oficial.js'), 'utf8'), context);
  const official = vm.runInContext('TEMA_MAQUINAS_U4_LMS', context);
  const all = vm.runInContext('TEMA_MAQUINAS_U4_DATA', context);
  assert.equal(official.length, 10);
  assert.equal(all.length, 30);
  assert.deepEqual(Array.from(official, q => q.correctaTexto), [
    'Espárragos',
    'La relación de transformación es la relación existente entre tensiones e intensidades en el primario y secundario del transformador',
    'Megóhmetro', 'Acorazado', 'Ahorro desde el punto de vista de fabricación',
    'Inducción electromagnética', 'De tensión', 'Entre 0,33 y 0,5 mm', '10',
    'Son corrientes parásitas producidas por la circulación de corriente por un campo magnético',
  ]);
  assert.deepEqual(Array.from(all.slice(0, 10), q => q.id), Array.from({length: 10}, (_, i) => 804401 + i));
  assert.ok(all.slice(10).every(q => q.tema.includes('PRÁCTICA DE APUNTES')));
  for (const question of official) {
    assert.equal(question.opciones.length, 4);
    assert.ok(question.opciones.includes(question.correctaTexto));
    assert.ok(question.tema.includes('TEST OFICIAL'));
  }
});
