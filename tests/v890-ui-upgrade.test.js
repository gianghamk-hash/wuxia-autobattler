import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { computeMvp, buildBattleSummary } from '../src/ui/BattleSummaryUI.js';

// Minimal DOM shim for testing buildBattleSummary rendering in Node
function makeMockDocument() {
  function createElement(tag) {
    const el = {
      tagName: tag.toUpperCase(),
      className: '',
      textContent: '',
      hidden: false,
      style: {},
      dataset: {},
      attributes: {},
      children: [],
      listeners: {},
      classList: {
        toggle(cls, force) {
          const parts = new Set(el.className.split(/\s+/).filter(Boolean));
          if (force) parts.add(cls);
          else parts.delete(cls);
          el.className = [...parts].join(' ');
        },
        contains(cls) {
          return el.className.split(/\s+/).includes(cls);
        }
      },
      setAttribute(k, v) { el.attributes[k] = String(v); },
      getAttribute(k) { return el.attributes[k]; },
      append(...nodes) {
        for (const n of nodes) if (n != null) el.children.push(n);
      },
      replaceChildren(...nodes) {
        el.children = [];
        el.append(...nodes);
      },
      addEventListener(evt, fn) {
        (el.listeners[evt] ??= []).push(fn);
      },
      querySelectorAll(sel) {
        const cls = sel.startsWith('.') ? sel.slice(1) : null;
        const out = [];
        const walk = (n) => {
          if (typeof n !== 'object' || !n) return;
          if (cls && n.className && n.className.split(/\s+/).includes(cls)) out.push(n);
          for (const c of n.children ?? []) walk(c);
        };
        walk(el);
        return out;
      }
    };
    return el;
  }
  return { createElement };
}

test('v8.9.0: BattleSummaryUI renders default 3-metric simultaneous horizontal bar chart + single-metric tabs', () => {
  const prevDoc = globalThis.document;
  globalThis.document = makeMockDocument();
  try {
    const stats = [
      { id: 'hero', team: 'home', name: 'Trần Quang Minh', damage: 4200, damageTaken: 1200, absorbed: 400, healing: 300, kills: 2, ultimates: 2, alive: true },
      { id: 'c1', team: 'home', name: 'Trần Minh Châu', damage: 1500, damageTaken: 3600, absorbed: 900, healing: 0, kills: 0, ultimates: 1, alive: true },
      { id: 'e1', team: 'enemy', name: 'Tướng Địch', damage: 2800, damageTaken: 4500, absorbed: 0, healing: 600, kills: 0, ultimates: 1, alive: false }
    ];
    const mvp = computeMvp(stats);
    assert.equal(mvp.id, 'hero');

    const root = buildBattleSummary(stats);
    const tabs = root.querySelectorAll('.bsum-tab-btn');
    assert.equal(tabs.length, 4, 'Should have 4 tabs: 3 Chỉ số + Sát thương + Chống chịu + Hồi phục');
    assert.equal(tabs[0].dataset.metric, 'all');
    assert.equal(tabs[0].getAttribute('aria-selected'), 'true');

    // Default view renders 3 simultaneous bars per unit (3 units x 3 bars = 9 lines)
    const triRows = root.querySelectorAll('.is-tri');
    assert.equal(triRows.length, 3);
    const triLines = root.querySelectorAll('.bsum-tri-line');
    assert.equal(triLines.length, 9);

    // Legend is visible in 3-metric mode and hidden when switching to single metric
    const legend = root.querySelectorAll('.bsum-legend')[0];
    assert.equal(legend.hidden, false);
    tabs[1].listeners.click[0]();
    assert.equal(legend.hidden, true);
    assert.equal(root.querySelectorAll('.bsum-tri-line').length, 0);
  } finally {
    globalThis.document = prevDoc;
  }
});

test('v8.9.0: Bottom Ultimate Dock supports Tier 1-6, 1-tap ultimate, silence/stun lock, and Nộ pulse', () => {
  const appSrc = fs.readFileSync('src/core/App.js', 'utf8');
  assert.ok(appSrc.includes("const ultBadge = node('span', '⚡ NỘ', 'afk-ult-badge');"));
  assert.ok(appSrc.includes('const ultLocked = Boolean('));
  assert.ok(appSrc.includes('hud.card.dataset.ultLocked ='));
  assert.ok(appSrc.includes('Math.min(\n          6,') || appSrc.includes('Math.min(6,'));
  const s26Css = fs.readFileSync('s26-zero-scroll.css', 'utf8');
  assert.ok(s26Css.includes('[data-tier="6"]'));
  assert.ok(s26Css.includes('v890UltPulse'));
  assert.ok(s26Css.includes('[data-ult-locked="true"]'));
});

test('v8.9.0: PrebattleUI uses compact circular icon filter bar & unified Tier 1-6 frames', () => {
  const pbSrc = fs.readFileSync('src/ui/PrebattleUI.js', 'utf8');
  assert.ok(pbSrc.includes('afk-filter-icon-btn'));
  assert.ok(pbSrc.includes('--flt-accent'));
  assert.ok(pbSrc.includes('ring.dataset.tier = String(unitTier)'));
  assert.ok(pbSrc.includes('pic.dataset.tier = String(trayTier)'));
  const bundleCss = fs.readFileSync('game-bundle.css', 'utf8');
  assert.ok(bundleCss.includes('.afk-tray-pic[data-tier="6"]'));
  assert.ok(bundleCss.includes('.roster-card .card-portrait[data-tier="6"]'));
  const s26Css = fs.readFileSync('s26-zero-scroll.css', 'utf8');
  assert.ok(s26Css.includes('.afk-filter-icon-btn'));
});

test('v8.9.0: index.html and sw.js versions are synced to 8.9.0', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.ok(html.includes('8.9.0'), 'index.html should contain 8.9.0');
  assert.ok(sw.includes('8.9.0'), 'sw.js should contain 8.9.0');
  assert.ok(!html.includes('8.8.1'), 'index.html should not retain stale 8.8.1');
  assert.ok(!sw.includes('8.8.1'), 'sw.js should not retain stale 8.8.1');
});
