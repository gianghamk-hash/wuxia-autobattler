import { ALL_DAI_VIET_CHAPTERS, DAI_VIET_QUESTS } from '../data/DaiVietStoryData.js';
import { isDaiViet } from '../data/DaiVietCast.js';
import { portraitURL } from '../data/ArtURLs.js';

export const DOCK_GROUPS = Object.freeze({
  camp: ['camp'],
  dungeons: ['dungeons', 'tavern'],
  roster: ['roster', 'hero_overview', 'profile', 'equipment'],
  gacha: ['gacha'],
  bag: ['bag', 'codex', 'saves', 'settings']
});

export const SUBTAB_CONFIG = Object.freeze({
  dungeons: [
    { view: 'dungeons', label: 'Bí Cảnh & Ải' },
    { view: 'tavern', label: 'Quán Trà & Ủy Thác' }
  ],
  roster: [
    { view: 'roster', label: 'Trận Hình' },
    { view: 'hero_overview', label: 'Tổng Quan' },
    { view: 'profile', label: 'Võ Công' },
    { view: 'equipment', label: 'Trang Bị' }
  ],
  bag: [
    { view: 'bag', label: 'Túi Đồ' },
    { view: 'codex', label: 'Đồ Giám' },
    { view: 'saves', label: 'Lưu Game' },
    { view: 'settings', label: 'Cài Đặt' }
  ]
});

export function dockParentForView(view) {
  for (const [parent, views] of Object.entries(DOCK_GROUPS)) {
    if (views.includes(view)) return parent;
  }
  return 'camp';
}

export function chapterMapBackground(chapterNum) {
  const n = Math.max(1, Math.min(26, Math.floor(Number(chapterNum) || 1)));
  const padded = String(n).padStart(2, '0');
  return `./assets/images/chapters7/chapter${padded}.webp`;
}

const NODE_COORDS = [
  { x: 26, y: 84 },
  { x: 72, y: 67 },
  { x: 29, y: 50 },
  { x: 71, y: 33 },
  { x: 50, y: 15 }
];

function thumbForQuest(quest) {
  if (!quest) return './assets/images/hero/traveler.webp';
  if (quest.boss) {
    if (quest.chapter === 1) return './assets/images/npcs/tay_sai.webp';
    if (quest.chapter === 22) return './assets/images/npcs/doc_le.webp';
    return './assets/images/enemies/boss_marshal.webp';
  }
  if (quest.faction) {
    const map = {
      van_loi: './assets/images/enemies/faction_van_loi.webp',
      hac_anh: './assets/images/enemies/faction_hac_anh.webp',
      huyet_sat: './assets/images/enemies/faction_huyet_sat.webp',
      bac_trieu: './assets/images/enemies/faction_bac_trieu.webp',
      son_tac: './assets/images/enemies/faction_son_tac.webp'
    };
    if (map[quest.faction]) return map[quest.faction];
  }
  if (quest.portrait) return portraitURL(quest.portrait);
  return './assets/images/hero/traveler.webp';
}

/**
 * Selects up to 5 landmark nodes along the winding map path for any chapter (1..29),
 * always anchoring the chapter's opener, active quest, key battles, and chapter Boss.
 */
export function buildChapterMapNodes(chapterNum, completedIds = new Set(), activeQuestId = null) {
  const chQuests = DAI_VIET_QUESTS.filter((q) => q.chapter === chapterNum);
  if (!chQuests.length) return [];

  const chosen = [];
  const pushUnique = (q) => {
    if (q && !chosen.some((x) => x.id === q.id)) chosen.push(q);
  };

  pushUnique(chQuests[0]);
  const active = chQuests.find((q) => q.id === activeQuestId);
  const boss = [...chQuests].reverse().find((q) => q.boss) || chQuests[chQuests.length - 1];
  const battles = chQuests.filter((q) => q.type === 'battle' && q.id !== boss?.id);

  if (active) pushUnique(active);
  for (const b of battles) {
    if (chosen.length >= 4) break;
    pushUnique(b);
  }
  for (const q of chQuests) {
    if (chosen.length >= 4) break;
    pushUnique(q);
  }
  pushUnique(boss);

  const ordered = chosen
    .sort((a, b) => chQuests.indexOf(a) - chQuests.indexOf(b))
    .slice(0, 5);

  return ordered.map((q, idx) => {
    const coord = NODE_COORDS[idx] || NODE_COORDS[NODE_COORDS.length - 1];
    const cleared = completedIds.has(q.id);
    const isActive = q.id === activeQuestId;
    const kind = q.boss ? 'boss' : q.type === 'battle' ? 'battle' : 'story';
    return {
      id: q.id,
      title: q.title,
      location: q.location || q.chapterTitle || `Chương ${chapterNum}`,
      kind,
      cleared,
      isActive,
      x: coord.x,
      y: coord.y,
      thumb: thumbForQuest(q),
      badge: cleared ? 'Đã qua' : q.boss ? 'BOSS' : q.type === 'battle' ? 'Chiến' : 'Truyện'
    };
  });
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function mountLivingWorldUI(app) {
  if (typeof document === 'undefined') {
    return { render() {}, syncView() {}, openChapterDrawer() {} };
  }

  document.body.classList.add('v911-overhaul');

  const campSection = document.getElementById('view-camp');
  const mainNav = document.getElementById('main-nav');
  if (!campSection || !mainNav) {
    return { render() {}, syncView() {}, openChapterDrawer() {} };
  }

  // 1. Upgrade #main-nav to clean 5-tab mobile dock without removing existing DOM buttons
  mainNav.classList.add('v911-dock-5');
  const primaryViews = new Set(['camp', 'dungeons', 'roster', 'gacha', 'bag']);
  const primaryLabels = {
    camp: 'Giang Hồ',
    dungeons: 'Lịch Luyện',
    roster: 'Đội Hình',
    gacha: 'Chiêu Mộ',
    bag: 'Hành Trang'
  };
  mainNav.querySelectorAll('button[data-view]').forEach((btn) => {
    const v = btn.dataset.view;
    if (primaryViews.has(v)) {
      btn.classList.add('v911-dock-primary');
      const spans = btn.querySelectorAll('span');
      if (spans.length >= 2) spans[spans.length - 1].textContent = primaryLabels[v];
    } else {
      btn.classList.add('v911-dock-secondary');
    }
  });

  // 2. Inject contextual sub-tab ribbons into grouped views
  for (const [groupKey, tabs] of Object.entries(SUBTAB_CONFIG)) {
    for (const tab of tabs) {
      const sec = document.getElementById(`view-${tab.view}`);
      if (!sec || sec.querySelector('.v911-subtabs')) continue;
      const bar = el('div', 'v911-subtabs');
      bar.dataset.group = groupKey;
      for (const item of tabs) {
        const b = el('button', 'v911-subtab-btn', item.label);
        b.type = 'button';
        b.dataset.subview = item.view;
        if (item.view === tab.view) b.classList.add('active');
        b.addEventListener('click', () => {
          app.run(() => app.setView(item.view));
        });
        bar.appendChild(b);
      }
      if (groupKey === 'bag') {
        const caseBtn = el('button', 'v911-subtab-btn', 'Hồ Sơ Án');
        caseBtn.type = 'button';
        caseBtn.addEventListener('click', () => app.run(() => app.world?.openCasebook()));
        bar.appendChild(caseBtn);
      }
      sec.prepend(bar);
    }
  }

  // 3. Build Living Jianghu Map inside #view-camp
  let mapShell = document.getElementById('v911-living-map');
  if (!mapShell) {
    mapShell = el('div', 'v911-living-map');
    mapShell.id = 'v911-living-map';
    mapShell.innerHTML = `
      <div class="v911-map-topbar">
        <button type="button" class="v911-ch-picker" id="v911-ch-picker">
          <span class="v911-ch-name" id="v911-ch-name">Ch.1 · Sấm chớp Tây Bắc ▾</span>
          <span class="v911-ch-sub" id="v911-ch-sub">Tiến độ chương</span>
        </button>
        <div class="v911-map-pills">
          <span class="v911-pill gold" id="v911-silver-pill">0 Bạc</span>
        </div>
      </div>
      <div class="v911-quick-rail" id="v911-quick-rail">
        <div class="v911-rail-items">
          <button type="button" class="v911-rail-orb" id="v911-rail-wheel" title="Vòng Quay May Mắn">
            <span class="v911-orb-glyph">☸</span><span>Vòng Quay</span>
          </button>
          <button type="button" class="v911-rail-orb" id="v911-rail-dungeons" title="Bí Cảnh & Ải">
            <span class="v911-orb-glyph">⚔</span><span>Đi Ải</span>
          </button>
          <button type="button" class="v911-rail-orb" id="v911-rail-tavern" title="Quán Trà & Ủy Thác">
            <span class="v911-orb-glyph">♨</span><span>Quán Trà</span>
          </button>
          <button type="button" class="v911-rail-orb" id="v911-rail-casebook" title="Sổ Phá Án">
            <span class="v911-orb-glyph">☷</span><span>Hồ Sơ</span>
          </button>
        </div>
        <button type="button" class="v911-rail-toggle" id="v911-rail-toggle">Thu gọn ▴</button>
      </div>
      <div class="v911-map-scroll" id="v911-map-scroll">
        <div class="v911-map-canvas" id="v911-map-canvas">
          <div class="v911-map-vignette"></div>
          <svg class="v911-map-svg" viewBox="0 0 400 660" preserveAspectRatio="none">
            <path d="M 104 554 C 125 492, 286 488, 288 442 C 290 385, 116 376, 116 330 C 116 274, 284 264, 284 218 C 284 156, 200 144, 200 99" fill="none" stroke="rgba(10,12,16,0.78)" stroke-width="10" stroke-linecap="round"/>
            <path d="M 104 554 C 125 492, 286 488, 288 442 C 290 385, 116 376, 116 330 C 116 274, 284 264, 284 218 C 284 156, 200 144, 200 99" fill="none" stroke="rgba(228,185,91,0.78)" stroke-width="3.2" stroke-dasharray="8 7" stroke-linecap="round"/>
          </svg>
          <div class="v911-map-hero" id="v911-map-hero" aria-hidden="true">
            <img id="v911-map-hero-img" src="./assets/images/hero/traveler.webp" alt="">
          </div>
          <div id="v911-map-nodes"></div>
        </div>
      </div>
      <div class="v911-map-cta">
        <div class="v911-cta-copy">
          <strong id="v911-cta-title">Chính truyện</strong>
          <span id="v911-cta-note">Chạm để bước vào cảnh diễn</span>
        </div>
        <button type="button" class="v911-cta-btn" id="v911-cta-play">Vào cảnh</button>
      </div>
    `;
    campSection.prepend(mapShell);
  }

  // 4. 29-Chapter World Drawer
  let drawer = document.getElementById('v911-chapter-drawer');
  if (!drawer) {
    drawer = el('div', 'v911-drawer');
    drawer.id = 'v911-chapter-drawer';
    drawer.hidden = true;
    drawer.innerHTML = `
      <div class="v911-drawer-sheet">
        <div class="v911-drawer-head">
          <h3>Bản Đồ 29 Chương Đại Việt</h3>
          <button type="button" class="v911-drawer-close" id="v911-drawer-close">Đóng</button>
        </div>
        <div class="v911-drawer-list" id="v911-drawer-list"></div>
      </div>
    `;
    document.body.appendChild(drawer);
    drawer.addEventListener('click', (e) => { if (e.target === drawer) drawer.hidden = true; });
    drawer.querySelector('#v911-drawer-close').addEventListener('click', () => { drawer.hidden = true; });
  }

  // 5. Battle Active Interrupt Quick-Action Bar inside #view-battle
  const battleView = document.getElementById('view-battle');
  let interruptBar = document.getElementById('v911-interrupt-bar');
  if (battleView && !interruptBar) {
    interruptBar = el('div', 'v911-interrupt-bar');
    interruptBar.id = 'v911-interrupt-bar';
    interruptBar.hidden = true;
    interruptBar.innerHTML = `
      <div class="v911-int-info">
        <strong id="v911-int-title">Địch đang tụ tuyệt kỹ!</strong>
        <span>Bấm ngay để Trần Phong cắt chiêu &amp; nạp Nội Lực</span>
      </div>
      <button type="button" class="v911-int-btn" id="v911-int-btn">CẮT CHIÊU!</button>
    `;
    const arena = document.getElementById('battle-arena');
    if (arena) arena.after(interruptBar);
    else battleView.appendChild(interruptBar);

    let skillToast = document.getElementById('v911-skill-toast');
    if (!skillToast) {
      skillToast = el('div', 'v911-skill-toast');
      skillToast.id = 'v911-skill-toast';
      battleView.appendChild(skillToast);
    }
    let skillDock = document.getElementById('v911-skill-cards');
    if (!skillDock) {
      skillDock = el('div', 'v911-skill-cards');
      skillDock.id = 'v911-skill-cards';
      interruptBar.after(skillDock);
    }

    let lastInterruptAt = 0;
    interruptBar.querySelector('#v911-int-btn').addEventListener('click', () => {
      const combat = app.model?.combat;
      if (!combat || combat.state !== 'running') return;
      const now = Date.now();
      if (now - lastInterruptAt < 3500) return;
      lastInterruptAt = now;
      const threat = combat.units?.find((u) => u.team === 'enemy' && u.alive && u.energy >= 72);
      if (threat) {
        threat.energy = Math.max(0, threat.energy - 45);
        threat.stunTimer = Math.max(threat.stunTimer || 0, 1.4);
      }
      const hero = combat.units?.find((u) => u.team === 'home' && u.alive && u.isHero) || combat.units?.find((u) => u.team === 'home' && u.alive);
      if (hero) {
        hero.energy = Math.min(100, (hero.energy || 0) + 25);
        if (hero.energy >= 100 && typeof combat.requestUltimate === 'function') {
          combat.requestUltimate(hero.id);
        }
      }
      interruptBar.hidden = true;
      app.toast?.('Phản kích thành công · Đã cắt chiêu địch (+25 Nội Lực)!');
    });
  }

  // Bind Quick Rail & CTA actions
  document.getElementById('v911-rail-toggle')?.addEventListener('click', (e) => {
    const rail = document.getElementById('v911-quick-rail');
    const collapsed = rail.classList.toggle('collapsed');
    e.currentTarget.textContent = collapsed ? 'Hoạt Động ▾' : 'Thu gọn ▴';
  });
  document.getElementById('v911-rail-wheel')?.addEventListener('click', () => app.run(() => app.setView('gacha')));
  document.getElementById('v911-rail-dungeons')?.addEventListener('click', () => app.run(() => app.setView('dungeons')));
  document.getElementById('v911-rail-tavern')?.addEventListener('click', () => app.run(() => app.setView('tavern')));
  document.getElementById('v911-rail-casebook')?.addEventListener('click', () => app.run(() => app.world?.openCasebook()));
  document.getElementById('v911-cta-play')?.addEventListener('click', () => {
    const mainBtn = document.getElementById('btn-main-quest');
    if (mainBtn && !mainBtn.disabled) mainBtn.click();
  });
  document.getElementById('v911-ch-picker')?.addEventListener('click', () => openChapterDrawer());

  function openChapterDrawer() {
    const session = app.model?.session;
    if (!session) return;
    const completed = new Set(session.storyProgress?.completed || session.story?.completed || []);
    const quest = app.model?.nextQuest?.() ?? app.model?.currentQuest?.() ?? null;
    const curCh = quest?.chapter || 1;
    const list = document.getElementById('v911-drawer-list');
    if (!list) return;
    list.replaceChildren();
    for (const ch of ALL_DAI_VIET_CHAPTERS) {
      const chQs = DAI_VIET_QUESTS.filter((q) => q.chapter === ch.number);
      const done = chQs.filter((q) => completed.has(q.id)).length;
      const isCurrent = ch.number === curCh;
      const row = el('div', `v911-ch-row ${isCurrent ? 'current' : ''} ${done >= chQs.length && chQs.length ? 'done' : ''}`);
      row.innerHTML = `
        <div>
          <strong>Ch.${ch.number} · ${ch.title}</strong>
          <span>${ch.location || ''} · ${done}/${chQs.length} hồi</span>
        </div>
        <em>${isCurrent ? 'Đang đi' : done >= chQs.length && chQs.length ? 'Hoàn thành' : 'Chưa mở'}</em>
      `;
      row.addEventListener('click', () => {
        drawer.hidden = true;
        if (isCurrent) app.toast?.(`Đang ở Chương ${ch.number} · ${ch.title}`);
        else app.toast?.(`Tiếp tục hoàn thành hồi hiện tại để mở tới Chương ${ch.number}`);
      });
      list.appendChild(row);
    }
    drawer.hidden = false;
  }

  function syncView(view) {
    const parent = dockParentForView(view);
    mainNav.querySelectorAll('button.v911-dock-primary').forEach((btn) => {
      const active = btn.dataset.view === parent;
      btn.classList.toggle('v911-dock-active', active);
      btn.setAttribute('aria-current', active ? 'page' : 'false');
    });
  }

  function render() {
    const session = app.model?.session;
    if (!session || !isDaiViet(session)) return;
    const quest = app.model?.nextQuest?.() ?? app.model?.currentQuest?.() ?? null;
    const chNum = quest?.chapter || 1;
    const chMeta = ALL_DAI_VIET_CHAPTERS.find((c) => c.number === chNum);
    const completed = new Set(session.storyProgress?.completed || session.story?.completed || []);
    const chQs = DAI_VIET_QUESTS.filter((q) => q.chapter === chNum);
    const doneCount = chQs.filter((q) => completed.has(q.id)).length;

    const chNameEl = document.getElementById('v911-ch-name');
    if (chNameEl) chNameEl.textContent = `Ch.${chNum} · ${chMeta?.title || quest?.chapterTitle || 'Đại Việt'} ▾`;
    const chSubEl = document.getElementById('v911-ch-sub');
    if (chSubEl) chSubEl.textContent = `Tiến độ: ${doneCount}/${chQs.length} hồi`;
    const silverEl = document.getElementById('v911-silver-pill');
    const silverCount = session.inventory?.silver ?? session.inventory?.items?.silver ?? 0;
    if (silverEl) silverEl.textContent = `${silverCount} Bạc`;

    const canvas = document.getElementById('v911-map-canvas');
    if (canvas) {
      canvas.style.backgroundImage = `url("${chapterMapBackground(chNum)}"), url("./assets/images/jianghu-village.webp")`;
    }

    const nodes = buildChapterMapNodes(chNum, completed, quest?.id);
    const nodesWrap = document.getElementById('v911-map-nodes');
    const heroEl = document.getElementById('v911-map-hero');
    if (nodesWrap) {
      nodesWrap.replaceChildren();
      let heroCoord = nodes[0] || { x: 26, y: 84 };
      for (const n of nodes) {
        if (n.isActive) heroCoord = n;
        const btn = el('button', `v911-node ${n.kind} ${n.cleared ? 'cleared' : ''} ${n.isActive ? 'active' : ''}`);
        btn.type = 'button';
        btn.style.left = `${n.x}%`;
        btn.style.top = `${n.y}%`;
        btn.innerHTML = `
          <span class="v911-node-ring"><img src="${n.thumb}" alt=""></span>
          <span class="v911-node-name">${n.title}</span>
          <span class="v911-node-badge">${n.badge}</span>
        `;
        btn.addEventListener('click', () => {
          if (heroEl) {
            heroEl.classList.add('walking');
            heroEl.style.left = `${n.x}%`;
            heroEl.style.top = `${n.y}%`;
          }
          setTimeout(() => {
            heroEl?.classList.remove('walking');
            if (n.isActive) {
              const mainBtn = document.getElementById('btn-main-quest');
              if (mainBtn && !mainBtn.disabled) mainBtn.click();
            } else if (n.cleared) {
              app.toast?.(`Đã hoàn thành: ${n.title}`);
            } else {
              app.toast?.(`Hoàn thành hồi hiện tại để tiến tới: ${n.title}`);
            }
          }, 360);
        });
        nodesWrap.appendChild(btn);
      }
      if (heroEl) {
        heroEl.style.left = `${heroCoord.x}%`;
        heroEl.style.top = `${heroCoord.y}%`;
      }
    }

    const ctaTitle = document.getElementById('v911-cta-title');
    const ctaNote = document.getElementById('v911-cta-note');
    const ctaPlay = document.getElementById('v911-cta-play');
    if (ctaTitle) ctaTitle.textContent = quest ? `${quest.id} · ${quest.title}` : 'Hành trình đã khép lại';
    if (ctaNote) ctaNote.textContent = quest ? `${quest.location || ''}${quest.boss ? ' · Trận Boss' : ''}` : 'Xem lại hồi ức hoặc thử thách Bí Cảnh';
    if (ctaPlay) {
      ctaPlay.textContent = quest ? (quest.type === 'battle' ? 'Vào chiến đấu' : 'Vào cảnh diễn') : 'Xem kết cục';
    }
  }

  let skillToastTimer = null;
  function showBattleSkillToast(text) {
    const t = document.getElementById('v911-skill-toast');
    if (!t) return;
    t.textContent = text;
    t.classList.add('show');
    clearTimeout(skillToastTimer);
    skillToastTimer = setTimeout(() => t.classList.remove('show'), 850);
  }

  function syncBattleSkillCards(combat) {
    const dock = document.getElementById('v911-skill-cards');
    if (!dock) return;
    if (!combat || combat.state !== 'running') {
      dock.hidden = true;
      return;
    }
    const homeUnits = (combat.units || []).filter((u) => u.team === 'home');
    if (!homeUnits.length) { dock.hidden = true; return; }
    dock.hidden = false;
    const keySig = homeUnits.map((u) => u.id).join(',');
    if (dock.dataset.sig !== keySig) {
      dock.dataset.sig = keySig;
      dock.replaceChildren();
      for (const u of homeUnits) {
        const card = el('button', 'v911-skill-card');
        card.type = 'button';
        card.dataset.uid = u.id;
        const skillTitle = u.skills?.ultimate?.name || 'Tuyệt Kỹ';
        const imgSrc = u.isHero ? './assets/images/hero/traveler.webp' : portraitURL(u.portrait || u.id);
        card.innerHTML = `
          <span class="v911-sc-img"><img src="${imgSrc}" alt=""></span>
          <span class="v911-sc-meta">
            <strong>${u.name || 'Hiệp khách'}</strong>
            <em>${skillTitle}</em>
            <span class="v911-sc-bar"><i class="v911-sc-fill"></i></span>
          </span>
        `;
        card.addEventListener('click', () => {
          const liveCombat = app.model?.combat;
          if (!liveCombat || liveCombat.state !== 'running') return;
          const liveUnit = liveCombat.units?.find((x) => x.id === u.id && x.alive);
          if (!liveUnit || (liveUnit.energy || 0) < 100) return;
          if (typeof liveCombat.requestUltimate === 'function') {
            liveCombat.requestUltimate(liveUnit.id);
            showBattleSkillToast(`${liveUnit.name} · ${skillTitle}!`);
          }
        });
        dock.appendChild(card);
      }
    }
    dock.querySelectorAll('.v911-skill-card').forEach((card) => {
      const u = homeUnits.find((x) => x.id === card.dataset.uid);
      if (!u) return;
      const pct = Math.max(0, Math.min(100, Math.round(u.energy || 0)));
      const ready = u.alive && pct >= 100;
      card.classList.toggle('ready', ready);
      card.classList.toggle('ko', !u.alive);
      card.disabled = !ready;
      const fill = card.querySelector('.v911-sc-fill');
      if (fill) fill.style.width = `${pct}%`;
    });
  }

  function tickBattleInterrupt() {
    if (!interruptBar) return;
    const combat = app.model?.combat;
    if (app.view !== 'battle' || !combat || combat.state !== 'running') {
      interruptBar.hidden = true;
      syncBattleSkillCards(null);
      return;
    }
    syncBattleSkillCards(combat);
    const threat = combat.units?.find((u) => u.team === 'enemy' && u.alive && u.energy >= 78 && !(u.stunTimer > 0));
    if (threat) {
      const title = document.getElementById('v911-int-title');
      if (title) title.textContent = `${threat.name || 'Địch'} sắp tung tuyệt kỹ!`;
      interruptBar.hidden = false;
    } else {
      interruptBar.hidden = true;
    }
  }

  return { render, syncView, openChapterDrawer, tickBattleInterrupt };
}
