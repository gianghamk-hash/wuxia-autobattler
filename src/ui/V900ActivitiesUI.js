/**
 * v9.0.0 Major Side-Content UI:
 * 1. Lương Thảo Hành Quân (AFK Chest + Free Daily Quick Harvest 2h)
 * 2. Ngũ Hành Kiếm Các (5-Element Towers)
 * 3. Bát Quái Trận Đồ (3-Floor Roguelike Labyrinth + Stacking Relics + Mercenaries)
 */

import { COMPANIONS_BY_ID } from '../data/CompanionsData.js';
import { SECT_ELEMENT } from '../data/StrategyData.js';
import { ensureSideState, computeIdleChest } from '../core/SideActivities.js';
import {
  ELEMENTAL_TOWERS,
  isElementalTowerOpen,
  LABYRINTH_RELICS_BY_ID,
  LABYRINTH_NODE_META
} from '../data/V900ActivitiesData.js';
import {
  ensureLabyrinthState,
  labyrinthTimeRemaining,
  selectableLabyrinthNodes
} from '../core/LabyrinthEngine.js';

const el = (tag, text, cls) => {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  if (cls) n.className = cls;
  return n;
};

const btn = (label, onClick, disabled = false, cls = '') => {
  const b = el('button', label, cls);
  b.type = 'button';
  b.disabled = Boolean(disabled);
  b.addEventListener('click', onClick);
  return b;
};

export function renderSupplyChestPanel(app, root, { action }) {
  const s = app.model.session;
  const now = app.model.now();
  ensureSideState(s, now);
  const chest = computeIdleChest(s, now);

  const hrs = Math.floor(chest.elapsedMinutes / 60);
  const mins = chest.elapsedMinutes % 60;
  const pad = (v) => String(v).padStart(2, '0');
  const pct = Math.min(100, Math.round((chest.elapsedMinutes / Math.max(1, chest.maxMinutes)) * 100));

  const card = el('section', undefined, 'panel v900-supply-card');
  const head = el('div', undefined, 'v900-banner-head');
  head.append(
    el('h3', '🏯 LƯƠNG THẢO HÀNH QUÂN'),
    el('span', `Chương ${chest.chapter}/24`, 'v900-badge-gold')
  );
  card.append(head);

  const progWrap = el('div', undefined, 'v900-supply-progress');
  const track = el('div', undefined, 'v900-supply-track');
  const fill = el('div', undefined, 'v900-supply-fill');
  fill.style.width = `${pct}%`;
  const progTxt = el(
    'span',
    `${pad(hrs)}:${pad(mins)} / ${pad(chest.maxHours)}:00${chest.capped ? ' · ĐÃ ĐẦY' : ''}`,
    'v900-supply-time'
  );
  track.append(fill, progTxt);
  progWrap.append(track);
  card.append(progWrap);

  const lootGrid = el('div', undefined, 'v900-loot-grid');
  for (const [icon, val, lbl] of [
    ['🪙', chest.silver.toLocaleString('vi-VN'), 'Bạc'],
    ['🌿', String(chest.herb), 'Thảo Dược'],
    ['⛏️', String(chest.ore), 'Đá Rèn'],
    ['✨', chest.xp.toLocaleString('vi-VN'), 'Tu Vi']
  ]) {
    const tile = el('div', undefined, 'v900-loot-tile');
    tile.append(el('span', icon, 'v900-loot-ico'), el('strong', val), el('small', lbl));
    lootGrid.append(tile);
  }
  card.append(lootGrid);

  const actions = el('div', undefined, 'v900-supply-actions');
  const claimBtn = btn(
    chest.canClaim ? 'Nhận Thưởng' : `Chờ ${chest.minClaimMinutes}p (${chest.elapsedMinutes}/${chest.minClaimMinutes}p)`,
    () => action('idle_claim'),
    !chest.canClaim,
    'v900-btn-crimson'
  );
  claimBtn.dataset.idleClaim = 'true';

  const quickBtn = btn(
    chest.canQuickClaim ? '⚡ Thu Nhanh 2h (Miễn phí)' : '✓ Đã Thu Nhanh hôm nay',
    () => action('idle_quick_claim'),
    !chest.canQuickClaim,
    'v900-btn-jade'
  );
  quickBtn.dataset.idleQuickClaim = 'true';

  actions.append(claimBtn, quickBtn);
  card.append(actions);
  root.append(card);
}

export function renderElemTowersHub(app, root, { action }) {
  const s = app.model.session;
  const now = app.model.now();
  const w = ensureSideState(s, now);
  const busy = Boolean(s.storyProgress.pendingEncounter || w.dungeon);

  // Top section: Lương Thảo Hành Quân
  renderSupplyChestPanel(app, root, { action });

  // Lower section: Ngũ Hành Kiếm Các
  const sec = el('section', undefined, 'panel v900-elem-hub');
  const head = el('div', undefined, 'v900-banner-head');
  head.append(
    el('h3', '⚔ NGŨ HÀNH KIẾM CÁC'),
    el('span', 'Thưởng mốc 5 tầng: Mảnh Vạn Năng', 'v900-badge-sub')
  );
  sec.append(
    head,
    el(
      'p',
      'Mỗi tháp chỉ cho phép nhân vật chính cùng đồng hành ĐÚNG HỆ xuất chiến (tự động chọn tướng đúng hệ từ đội hình & kho dự bị). Chủ Nhật mở cả 5 tháp!',
      'hint'
    )
  );

  const grid = el('div', undefined, 'v900-tower-grid');
  for (const t of ELEMENTAL_TOWERS) {
    const open = isElementalTowerOpen(t.element, now);
    const st = w.elemTowers?.[t.element] ?? { floor: 1, bestFloor: 0 };
    const eligibleCount = s.party.unlocked.filter((id) => {
      const def = COMPANIONS_BY_ID[id];
      if (!def) return false;
      const sect = s.adventure?.tactics?.affiliations?.[id] ?? def.sect;
      return (def.element ?? SECT_ELEMENT[sect]) === t.element;
    }).length;

    const card = el('article', undefined, `v900-tower-card ${open ? 'is-open' : 'is-locked'}`);
    card.dataset.elemTower = t.element;
    card.style.setProperty('--tower-color', t.color);
    card.style.background = t.accentBg;

    card.append(
      el('span', open ? 'Đang Mở' : 'Khóa', `v900-tower-status ${open ? 'open' : 'locked'}`),
      el('div', t.icon, 'v900-tower-emblem'),
      el('strong', t.short, 'v900-tower-short'),
      el('span', `Tầng ${st.floor}`, 'v900-tower-floor'),
      el('small', `${eligibleCount} đồng hành hệ ${t.short}`, 'v900-tower-roster'),
      el('small', t.openLabel, 'v900-tower-days')
    );

    const fightBtn = btn(
      open ? `Leo Tầng ${st.floor}` : 'Chưa mở',
      () =>
        app.run(() => {
          app.model.startElementalTower(t.element);
          app.enterBattle();
        }),
      busy || !open,
      open ? 'v900-tower-btn' : 'v900-tower-btn disabled'
    );
    card.append(fightBtn);
    grid.append(card);
  }
  sec.append(grid);
  root.append(sec);
}

export function renderLabyrinthHub(app, root) {
  const s = app.model.session;
  const now = app.model.now();
  const w = ensureSideState(s, now);
  const lab = ensureLabyrinthState(s, now);
  const timer = labyrinthTimeRemaining(now);
  const busy = Boolean(s.storyProgress.pendingEncounter || w.dungeon);
  const selectable = new Set(selectableLabyrinthNodes(lab));

  const wrap = el('section', undefined, 'panel v900-lab-wrap');
  const head = el('div', undefined, 'v900-banner-head');
  head.append(
    el('h3', `☯ BÁT QUÁI TRẬN ĐỒ — Tầng ${lab.floor}/${lab.maxFloors}`),
    el('span', `⏳ ${timer.formatted}`, 'v900-badge-gold')
  );
  wrap.append(head);

  // Owned Relics & Mercenaries Tray
  const tray = el('div', undefined, 'v900-relic-tray');
  const trayTitle = el(
    'div',
    `Bảo Vật Đang Có (${lab.relics.length})${lab.mercenaries.length ? ` · Mượn Tạm: ${lab.mercenaries.map((id) => COMPANIONS_BY_ID[id]?.name ?? id).join(', ')}` : ''}`,
    'v900-tray-title'
  );
  tray.append(trayTitle);
  const trayIcons = el('div', undefined, 'v900-relic-list');
  if (!lab.relics.length) {
    trayIcons.append(el('span', 'Chưa có Bảo Vật — thắng trận đầu để chọn 1 trong 3 Bảo Vật!', 'hint'));
  } else {
    for (const rId of lab.relics) {
      const r = LABYRINTH_RELICS_BY_ID[rId];
      if (!r) continue;
      const chip = el('span', `${r.icon} ${r.name}`, `v900-relic-chip rarity-${r.rarity}`);
      chip.title = `${r.name} (${r.rarityLabel}): ${r.desc}`;
      trayIcons.append(chip);
    }
  }
  tray.append(trayIcons);
  wrap.append(tray);

  // Pending Interactive Overlay: Relic Draft / Mercenary Recruit / Merchant
  if (lab.pendingRelics?.length) {
    const pickBox = el('div', undefined, 'v900-draft-box');
    pickBox.append(el('h4', '✨ CHỌN 1 BẢO VẬT (Cộng dồn suốt lượt Trận Đồ)'));
    const cards = el('div', undefined, 'v900-draft-grid');
    for (const rId of lab.pendingRelics) {
      const r = LABYRINTH_RELICS_BY_ID[rId];
      if (!r) continue;
      const c = el('div', undefined, `v900-draft-card rarity-${r.rarity}`);
      c.append(
        el('div', r.icon, 'v900-draft-ico'),
        el('strong', r.name),
        el('p', r.desc, 'v900-draft-desc'),
        el('span', r.rarityLabel, `v900-rarity-tag rarity-${r.rarity}`),
        btn('CHỌN', () => app.run(() => {
          app.model.pickLabyrinthRelic(r.id);
          app.render();
        }), false, 'v900-btn-crimson')
      );
      cards.append(c);
    }
    pickBox.append(cards);
    wrap.append(pickBox);
  } else if (lab.pendingRecruit?.length) {
    const pickBox = el('div', undefined, 'v900-draft-box');
    pickBox.append(el('h4', '⛺ CHIÊU MỘ TẠM — Mượn 1 cao thủ đi cùng hết Trận Đồ'));
    const cards = el('div', undefined, 'v900-draft-grid');
    for (const compId of lab.pendingRecruit) {
      const comp = COMPANIONS_BY_ID[compId];
      if (!comp) continue;
      const c = el('div', undefined, 'v900-draft-card rarity-legendary');
      c.append(
        el('div', '🥋', 'v900-draft-ico'),
        el('strong', comp.name),
        el('p', `${comp.role ?? 'Cao thủ'} · Bậc ${comp.tier ?? 4}`, 'v900-draft-desc'),
        el('span', comp.element ?? SECT_ELEMENT[comp.sect] ?? 'Giang hồ', 'v900-rarity-tag rarity-legendary'),
        btn('MƯỢN TẠM', () => app.run(() => {
          app.model.pickLabyrinthMercenary(comp.id);
          app.render();
        }), false, 'v900-btn-jade')
      );
      cards.append(c);
    }
    pickBox.append(cards);
    wrap.append(pickBox);
  } else if (lab.pendingMerchant?.length) {
    const pickBox = el('div', undefined, 'v900-draft-box');
    pickBox.append(el('h4', '🏮 THƯƠNG NHÂN BÍ ẨN — Chọn 1 ưu đãi'));
    const cards = el('div', undefined, 'v900-draft-grid');
    for (const offer of lab.pendingMerchant) {
      const r = offer.kind === 'relic' ? LABYRINTH_RELICS_BY_ID[offer.id] : null;
      const c = el('div', undefined, `v900-draft-card rarity-${r?.rarity ?? 'epic'}`);
      c.append(
        el('div', r?.icon ?? '🧪', 'v900-draft-ico'),
        el('strong', r?.name ?? offer.name),
        el('p', r?.desc ?? offer.desc, 'v900-draft-desc'),
        el('span', offer.cost > 0 ? `${offer.cost} bạc` : 'Miễn phí', 'v900-rarity-tag'),
        btn(offer.cost > 0 ? `MUA (${offer.cost} bạc)` : 'NHẬN NGAY', () => app.run(() => {
          app.model.buyLabyrinthMerchant(offer.id);
          app.render();
        }), false, offer.cost > 0 ? 'v900-btn-crimson' : 'v900-btn-jade')
      );
      cards.append(c);
    }
    pickBox.append(cards);
    wrap.append(pickBox);
  }

  // Branching Map (Rows 4 Boss -> Row 0 Entry)
  if (lab.completed) {
    const done = el('div', undefined, 'v900-lab-done');
    done.append(
      el('h4', '🏆 ĐÃ PHÁ GIẢI TRỌN VẸN 3 TẦNG BÁT QUÁI TRẬN ĐỒ!'),
      el('p', `Chu kỳ mới sẽ tự động mở sau ${timer.formatted}.`, 'hint')
    );
    wrap.append(done);
  } else {
    const mapBox = el('div', undefined, 'v900-lab-map');
    for (let rowIdx = 4; rowIdx >= 0; rowIdx--) {
      const rowNodes = lab.nodes.filter((n) => n.row === rowIdx);
      const rowEl = el('div', undefined, `v900-lab-row row-${rowIdx}`);
      for (const nd of rowNodes) {
        const meta = LABYRINTH_NODE_META[nd.type] ?? LABYRINTH_NODE_META.ambush;
        const cleared = lab.clearedNodes.includes(nd.id);
        const canGo = selectable.has(nd.id) && !busy;
        const isCurrent = lab.lastNodeId === nd.id;

        const nodeBtn = btn(
          '',
          () =>
            app.run(() => {
              const started = app.model.chooseLabyrinthNode(nd.id);
              if (started) app.enterBattle();
              else app.render();
            }),
          !canGo,
          `v900-lab-node type-${nd.type}${cleared ? ' is-cleared' : ''}${canGo ? ' is-selectable' : ''}${isCurrent ? ' is-current' : ''}`
        );
        nodeBtn.dataset.labNode = nd.id;
        nodeBtn.title = meta.desc;
        nodeBtn.append(
          el('span', cleared ? '✓' : meta.icon, 'v900-node-ico'),
          el('strong', meta.label, 'v900-node-lbl')
        );
        rowEl.append(nodeBtn);
      }
      mapBox.append(rowEl);
    }
    wrap.append(mapBox);
  }

  // Persistent Team HP / Energy Strip
  const squadStrip = el('div', undefined, 'v900-lab-squad');
  const ids = ['hero', ...(s.party?.active ?? []), ...(lab.mercenaries ?? [])];
  const seen = new Set();
  for (const id of ids) {
    if (seen.has(id)) continue;
    seen.add(id);
    const name = id === 'hero' ? s.hero.name : (COMPANIONS_BY_ID[id]?.name ?? id);
    const hpRatio = typeof lab.hpMap?.[id] === 'number' ? lab.hpMap[id] : 1;
    const en = lab.energyMap?.[id] ?? 0;
    const pill = el('div', undefined, `v900-squad-unit${hpRatio <= 0 ? ' is-dead' : ''}`);
    const hpBar = el('div', undefined, 'v900-mini-bar');
    const hpFill = el('div', undefined, 'v900-mini-hp');
    hpFill.style.width = `${Math.round(hpRatio * 100)}%`;
    hpBar.append(hpFill);
    const enBar = el('div', undefined, 'v900-mini-bar');
    const enFill = el('div', undefined, 'v900-mini-en');
    enFill.style.width = `${Math.min(100, Math.round(en))}%`;
    enBar.append(enFill);
    pill.append(el('small', name), hpBar, enBar);
    squadStrip.append(pill);
  }
  wrap.append(squadStrip);

  root.append(wrap);
}
