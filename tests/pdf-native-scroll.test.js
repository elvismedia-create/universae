const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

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

test('el Pencil dibuja sin desplazar y el dedo conserva el scroll nativo', () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'pdf-local-store.js'), 'utf8');
  const guard = source.match(/function attachPenScrollGuard\([\s\S]*?\n  \}/)?.[0];
  assert.ok(guard);
  const listeners = new Map();
  const state = { tool: 'pen', activePenPointerId: null };
  vm.runInNewContext(`${guard}; attachPenScrollGuard(container, state);`, {
    container: { addEventListener: (name, handler, options) => listeners.set(name, { handler, options }) }, state, Array
  });
  assert.equal(listeners.get('touchstart').options.passive, false);
  assert.equal(listeners.get('touchmove').options.capture, true);
  let prevented = 0;
  const gesture = (type, count = 1) => ({ touches: Array.from({ length: count }, () => ({})),
    changedTouches: [{ touchType: type }], preventDefault: () => { prevented++; } });
  listeners.get('touchstart').handler(gesture('stylus'));
  listeners.get('touchmove').handler(gesture('stylus'));
  assert.equal(prevented, 2);
  listeners.get('touchmove').handler(gesture('direct'));
  listeners.get('touchmove').handler(gesture('stylus', 2));
  assert.equal(prevented, 2);
  state.activePenPointerId = 7;
  listeners.get('touchmove').handler(gesture('direct'));
  assert.equal(prevented, 3);
  state.tool = 'pan';
  listeners.get('touchstart').handler(gesture('stylus'));
  assert.equal(prevented, 3);
});
