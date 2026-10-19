const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');

test('U5 incorpora diez preguntas oficiales verificadas y conserva veinte de práctica', () => {
  const context = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(root, 'data-t3-maquinas-electricas-oficial.js'), 'utf8'), context);
  const official = vm.runInContext('TEMA_MAQUINAS_U5_LMS', context);
  const all = vm.runInContext('TEMA_MAQUINAS_U5_DATA', context);
  assert.equal(official.length, 10);
  assert.equal(all.length, 30);
  assert.deepEqual(Array.from(official, q => q.id), Array.from({ length: 10 }, (_, i) => 805501 + i));
  assert.deepEqual(Array.from(official, q => q.opciones.indexOf(q.correctaTexto)), [0, 3, 1, 0, 1, 0, 2, 1, 0, 3]);
  assert.ok(all.slice(10).every(q => q.tema.includes('PRÁCTICA DE APUNTES')));
  for (const q of official) {
    assert.equal(q.opciones.length, 4);
    assert.ok(q.opciones.includes(q.correctaTexto));
    assert.ok(q.tema.includes('TEST OFICIAL'));
  }
  for (const n of [8, 10]) {
    const image = official[n - 1].imagen;
    assert.equal(image, `assets/maquinas-u5-oficial/pregunta-${n}.png`);
    assert.equal(fs.readFileSync(path.join(root, image)).subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  }
});
