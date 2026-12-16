import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { App } from '../src/core/App.js';
import { SoundManager } from '../src/audio/SoundManager.js';

function makeMockEl(id) {
  const attrs = new Map();
  return {
    id,
    value: '',
    textContent: '',
    title: '',
    checked: false,
    children: [],
    replaceChildren(...nodes) { this.children = nodes; },
    setAttribute(k, v) { attrs.set(k, String(v)); },
    getAttribute(k) { return attrs.get(k); }
  };
}

test('App.applyAudio runs cleanly with real SoundManager and never throws ReferenceError', () => {
  const ids = ['audio-volume', 'audio-bgm-label', 'audio-sfx-volume', 'audio-sfx-label', 'smart-hold-stun', 'btn-audio', 'audio-status'];
  const dom = Object.fromEntries(ids.map((id) => [id, makeMockEl(id)]));
  const prevDoc = globalThis.document;
  globalThis.document = {
    getElementById: (id) => dom[id] ?? null,
    createElement: (tag) => ({ tag, attrs: {}, dataset: {}, setAttribute(k, v) { this.attrs[k] = v; }, append() {}, classList: { add() {} } })
  };
  try {
    const fakeApp = {
      model: { session: { settings: { muted: false, volume: 0.35, bgmVolume: 0.4, sfxVolume: 0.65, smartHoldStun: true } } },
      sound: new SoundManager({ AudioContext: null })
    };
    App.prototype.applyAudio.call(fakeApp);
    assert.equal(dom['audio-volume'].value, '40');
    assert.equal(dom['audio-sfx-volume'].value, '65');
    assert.match(dom['audio-status'].textContent, /Nhạc 40%.*Hiệu ứng 65%/);
  } finally {
    globalThis.document = prevDoc;
  }
});

test('index.html and sw.js cache versions are synchronized', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  const htmlVer = html.match(/src="\.\/src\/main\.js\?v=([^"]+)"/)?.[1];
  const swVer = sw.match(/CACHE_NAME\s*=\s*'dvkh-cache-v([^']+)'/)?.[1];
  const swMainVer = sw.match(/\.\/src\/main\.js\?v=([^']+)/)?.[1];
  assert.ok(htmlVer && swVer && swMainVer);
  assert.equal(htmlVer, swVer, 'index.html main.js version must match sw.js CACHE_NAME');
  assert.equal(swMainVer, swVer, 'sw.js CORE_SHELL main.js version must match CACHE_NAME');
});
