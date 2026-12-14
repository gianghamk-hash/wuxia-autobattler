import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  LAYOUT_MODES,
  normalizeLayoutMode,
  resolveEffectiveLayout,
  loadLayoutMode,
  saveLayoutMode
} from '../src/ui/LayoutMode.js';

test('layout mode defaults to portrait and supports portrait, landscape, and auto', () => {
  assert.deepEqual(LAYOUT_MODES, ['portrait', 'landscape', 'auto']);
  assert.equal(normalizeLayoutMode(undefined), 'portrait');
  assert.equal(normalizeLayoutMode('invalid'), 'portrait');
  assert.equal(normalizeLayoutMode('landscape'), 'landscape');
  assert.equal(normalizeLayoutMode('auto'), 'auto');

  assert.equal(resolveEffectiveLayout('portrait', { width: 1440, height: 900 }), 'portrait');
  assert.equal(resolveEffectiveLayout('landscape', { width: 390, height: 844 }), 'landscape');
  assert.equal(resolveEffectiveLayout('auto', { width: 390, height: 844 }), 'portrait');
  assert.equal(resolveEffectiveLayout('auto', { width: 844, height: 390 }), 'landscape');
  assert.equal(resolveEffectiveLayout('auto', { width: 1280, height: 720 }), 'landscape');
  assert.equal(resolveEffectiveLayout('auto', { width: 520, height: 480 }), 'portrait');
});

test('layout mode persists cleanly to storage and falls back to portrait', () => {
  const store = new Map();
  const mockStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v))
  };
  assert.equal(loadLayoutMode(mockStorage), 'portrait');
  assert.equal(saveLayoutMode('landscape', mockStorage), 'landscape');
  assert.equal(loadLayoutMode(mockStorage), 'landscape');
  assert.equal(saveLayoutMode('auto', mockStorage), 'auto');
  assert.equal(loadLayoutMode(mockStorage), 'auto');
});

test('index.html defaults to portrait layout, loads layout-modes.css, and wires toggle + settings controls', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<html[^>]+data-layout="portrait"/);
  assert.match(html, /href="\.\/layout-modes\.css(\?v=[^"]*)?"/);
  assert.match(html, /id="btn-layout-toggle"/);
  assert.match(html, /data-layout-choice="portrait"/);
  assert.match(html, /data-layout-choice="landscape"/);
  assert.match(html, /data-layout-choice="auto"/);
});
