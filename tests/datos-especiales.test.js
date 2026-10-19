const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

test('los datos de temas y módulos especiales cargan juntos', () => {
  const context = vm.createContext({});
  for (const file of ['data-temas.js', 'data-especial.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context, { filename: file });
  }
  assert.equal(vm.runInContext('Array.isArray(LETRAS_TEST_DATA)', context), true);
  assert.equal(vm.runInContext('Array.isArray(TALLER_PLANOS_DATA)', context), true);
  assert.equal(vm.runInContext('Array.isArray(REBT_ESTRUCTURA_DATA)', context), true);
});
