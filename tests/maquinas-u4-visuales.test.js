const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'data-maquinas-u3-catalogo.js'), 'utf8'), context);
vm.runInNewContext(fs.readFileSync(path.join(root, 'test-visual-maquinas.js'), 'utf8'), context);

test('U3 conserva sus 15 símbolos anteriores, añade las 139 entradas y U4 mantiene progreso independiente', () => {
  const { u3, u4 } = context.window.MAQUINAS_VISUALES;
  assert.equal(u3.levels.slice(0, 3).flatMap(level => level.questions).length, 15);
  assert.equal(u3.levels.slice(3).flatMap(level => level.questions).length, 139);
  assert.equal(u4.levels.flatMap(level => level.questions).length, 15);
  assert.notEqual(u3.key, u4.key);
  assert.equal(u4.pdfIndex, 4);
});

test('las diez familias de U3 cubren cada fila del PDF con recortes distintos', () => {
  const catalogue = context.window.MAQUINAS_U3_CATALOGO;
  assert.deepEqual(Array.from(catalogue, group => group.name), [
    'Corrientes y conexiones', 'Conductores', 'Protecciones', 'Mandos mecánicos',
    'Contactos', 'Bobinas', 'Máquinas eléctricas', 'Señalización',
    'Nomenclatura', 'Designación de elementos',
  ]);
  const slugs = new Set();
  const worker = fs.readFileSync(path.join(root, 'maquinas-u3-cache-manifest.js'), 'utf8');
  const serviceWorker = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  assert.match(serviceWorker, /importScripts\('\.\/maquinas-u3-cache-manifest\.js'\)/);
  assert.match(serviceWorker, /\.\.\.self\.MAQUINAS_U3_CACHE_ASSETS/);
  for (const group of catalogue) for (const [slug, page, label] of group.entries) {
    assert.ok(label && page >= 4 && page <= 10);
    assert.ok(!slugs.has(slug), slug);
    slugs.add(slug);
    const filename = `assets/simbolos-maquinas-u3-completo/${slug}.png`;
    assert.equal(fs.readFileSync(path.join(root, filename)).subarray(1, 4).toString(), 'PNG');
    assert.ok(worker.includes(filename), filename);
  }
  assert.equal(slugs.size, 139);
  for (const level of context.window.MAQUINAS_VISUALES.u3.levels.slice(3)) {
    assert.ok(level.questions.length >= 7 && level.questions.length <= 12);
    for (const [, , answer, options] of level.questions) {
      assert.equal(options.length, 4);
      assert.equal(new Set(options).size, 4);
      assert.ok(options.includes(answer));
    }
  }
});

test('cada pregunta visual U4 tiene respuesta válida e imagen original accesible', () => {
  const { u4 } = context.window.MAQUINAS_VISUALES;
  assert.equal(u4.levels.length, 3);
  for (const level of u4.levels) {
    assert.equal(level.questions.length, 5);
    for (const [slug, page, answer, options] of level.questions) {
      assert.ok(options.includes(answer), slug);
      assert.ok([4, 5, 6, 8, 16, 17, 18].includes(page), slug);
      const bytes = fs.readFileSync(path.join(root, u4.base, `${slug}.png`));
      assert.equal(bytes.subarray(1, 4).toString(), 'PNG', slug);
    }
  }
});

test('el trabajador sin conexión incluye código e imágenes U4', () => {
  const worker = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  assert.match(worker, /\.\/test-visual-maquinas\.js/);
  assert.doesNotMatch(worker, /\.\/simbolos-maquinas-u3\.js/);
  const { u4 } = context.window.MAQUINAS_VISUALES;
  for (const [slug] of u4.levels.flatMap(level => level.questions)) {
    assert.ok(worker.includes(`./${u4.base}${slug}.png`), slug);
  }
});
