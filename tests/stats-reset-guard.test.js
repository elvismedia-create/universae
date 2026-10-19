const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

test('el borrado global solo ocurre tras escribir BORRAR en Stats', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const script = fs.readFileSync(path.join(__dirname, '..', 'motor.js'), 'utf8');
  assert.doesNotMatch(html, /onclick="borrarDatosGlobales\(\)"/);
  assert.match(script, /Borrar todos los datos/);
  const fn = script.match(/function borrarDatosGlobales\(\) \{[\s\S]*?\n\}/)?.[0];
  assert.ok(fn);
  for (const response of [null, '', 'borrar', 'BORRA']) {
    let clears = 0;
    let reloads = 0;
    const context = { prompt: () => response, localStorage: { clear: () => clears++ }, location: { reload: () => reloads++ } };
    vm.runInNewContext(`${fn}; borrarDatosGlobales()`, context);
    assert.equal(clears, 0);
    assert.equal(reloads, 0);
  }
  let clears = 0;
  let reloads = 0;
  vm.runInNewContext(`${fn}; borrarDatosGlobales()`, {
    prompt: () => 'BORRAR',
    localStorage: { clear: () => clears++ },
    location: { reload: () => reloads++ },
  });
  assert.equal(clears, 1);
  assert.equal(reloads, 1);
});
