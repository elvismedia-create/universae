const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

test('el test real de U3 conserva sus diez respuestas y seis símbolos originales', () => {
  const context = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data-t3-maquinas-electricas-oficial.js'), 'utf8'), context);
  const questions = vm.runInContext('TEMA_MAQUINAS_U3_LMS', context);
  const previous = vm.runInContext('TEMA_MAQUINAS_U3_DATA.filter(q => q.id >= 800301 && q.id <= 800320)', context);
  assert.equal(questions.length, 10);
  assert.deepEqual(Array.from(questions, q => q.correctaTexto), [
    'Mandos mecánicos.',
    'Todas las opciones anteriores son parte del equipamiento mínimo necesario para realizar el mantenimiento preventivo.',
    'Saber, sin que las máquinas presenten ningún síntoma, si cumplen todas las garantías de seguridad establecidas.',
    'Regletero, con referencias de bornas.',
    'Corriente alterna.',
    'Conductores trenzados.',
    'Cortacircuito fusible con percutor.',
    'Esquema unifilar',
    'Tierra de protección.',
    'Esquema funcional'
  ]);
  assert.equal(previous.length, 20);
  assert.ok(previous.every(q => q.tema.includes('PRÁCTICA DE APUNTES')));
  assert.deepEqual(Array.from(questions.filter(q => q.imagen), q => q.id), [803301, 803304, 803305, 803306, 803307, 803309]);
  for (const question of questions) {
    assert.equal(question.opciones.length, 4);
    assert.ok(question.opciones.includes(question.correctaTexto));
    if (question.imagen) {
      const image = fs.readFileSync(path.join(__dirname, '..', question.imagen));
      assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    }
  }
});
