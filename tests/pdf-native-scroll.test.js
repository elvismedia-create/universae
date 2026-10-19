const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('el dedo usa desplazamiento nativo con inercia en los tres modos de edición', () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'pdf-local-store.js'), 'utf8');
  for (const tool of ['pen', 'eraser', 'highlight']) {
    const rule = tool === 'highlight'
      ? source.match(/\.pdf-text-layer\[data-tool="highlight"\]\s*\{([^}]+)\}/)?.[1]
      : source.match(new RegExp(`\\.pdf-draw-layer\\[data-tool="${tool}"\\]\\s*\\{([^}]+)\\}`))?.[1];
    assert.match(rule || '', /touch-action:\s*pan-x pan-y/);
  }
  assert.doesNotMatch(source, /attachFingerPan/);
  assert.match(source, /if \(event\.pointerType === 'touch'\) return;/);
});
