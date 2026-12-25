/**
 * Đại Việt Kỳ Hiệp Truyện — v10.0.0 Phase 1
 * Vertical-Screen 2D Top-Down Overworld Engine + 5-Button Single-Row Navigation Controller.
 * Connects directly to live App.js state (model.nextQuest(), app.showMain(), app.setView()).
 */

const WORLD_W = 1920;
const WORLD_H = 1080;

const OBSTACLES = [
  { x: 40, y: 20, w: 620, h: 350 },    // Quán Rồng Lửa roof & upper building
  { x: 660, y: 20, w: 230, h: 455 },   // Upper waterfall & waterwheel stream
  { x: 375, y: 615, w: 230, h: 165 },  // Lower waterfall drop
  { x: 0, y: 845, w: 210, h: 160 },    // Far bottom-left stream bank
  { x: 1275, y: 355, w: 115, h: 95 },  // War drum pedestal in arena
];

const NAV_GROUPS = {
  roster: [
    { view: 'roster', label: 'Đội hình' },
    { view: 'profile', label: 'Cường hóa' },
    { view: 'equipment', label: 'Trang bị' },
  ],
  dungeons: [
    { view: 'dungeons', label: 'Bí cảnh' },
    { view: 'tavern', label: 'Quán trà' },
    { view: 'bag', label: 'Túi đồ' },
  ],
  hero_overview: [
    { view: 'hero_overview', label: 'Tổng quan NV' },
    { view: 'saves', label: 'Lưu / Tải' },
  ],
};

const VIEW_TO_PARENT = {
  camp: 'camp',
  roster: 'roster',
  profile: 'roster',
  equipment: 'roster',
  gacha: 'gacha',
  dungeons: 'dungeons',
  tavern: 'dungeons',
  bag: 'dungeons',
  hero_overview: 'hero_overview',
  saves: 'hero_overview',
};

const VISIBLE_5_VIEWS = new Set(['camp', 'roster', 'gacha', 'dungeons', 'hero_overview']);

const NAV_LABELS = {
  camp: 'Giang Hồ',
  roster: 'Đội Hình',
  gacha: 'Chiêu Mộ',
  dungeons: 'Hoạt Động',
  hero_overview: 'Hồ Sơ',
};

const BASE_NPCS = [
  {
    id: 'quan_chu',
    name: 'Quán chủ',
    x: 490,
    y: 425,
    facing: 'down',
    colors: { coat: '#6b492e', trim: '#d6a456', hair: '#2e241d', skin: '#e6be9a', apron: '#dfd1b6' },
    ambient: 'Củi còn ẩm lắm, rảnh tay thì ghé vào phụ bếp một tay nhé cậu nhóc!',
  },
  {
    id: 'be_na',
    name: 'Bé Na',
    x: 432,
    y: 505,
    facing: 'right',
    small: true,
    colors: { coat: '#b5463a', trim: '#f2c86b', hair: '#241a15', skin: '#efd0b2' },
    ambient: 'Huynh Trần Phong đi cẩn thận nhé! Đợi cơm chín cháu phần miếng cháy giòn.',
  },
  {
    id: 'kha_van',
    name: 'Kha Vân',
    x: 995,
    y: 575,
    facing: 'left',
    hasSword: true,
    colors: { coat: '#1e4e45', trim: '#d5a852', hair: '#1d1917', skin: '#e8c4a2' },
    ambient: 'Trước ngày sát hạch Ngũ Viện, giữ vững nhịp thở và đừng rời tầm mắt ta.',
  },
  {
    id: 'huyen_co_tu',
    name: 'Huyền Cơ Tử',
    x: 1472,
    y: 252,
    facing: 'down',
    hasBeard: true,
    colors: { coat: '#d5ccb8', trim: '#4b6c61', hair: '#e8e4dc', skin: '#e6c09d' },
    ambient: 'Khà khà, rặng trúc này tĩnh khí lắm. Hít sâu tụ khí về đan điền đi cậu nhóc!',
  },
  {
    id: 'enemy_lead',
    name: 'Hà Lập',
    x: 1335,
    y: 585,
    facing: 'left',
    isEnemy: true,
    colors: { coat: '#6f2320', trim: '#e0b14b', hair: '#1d1614', skin: '#dfba98' },
    ambient: 'Coi chừng cái thân đấy, sân hội này không phải chỗ cho kẻ lạ mặt lộng hành đâu!',
  },
];

function isBlocked(x, y) {
  if (x < 48 || x > WORLD_W - 48 || y < 56 || y > WORLD_H - 48) return true;
  for (const o of OBSTACLES) {
    if (x > o.x && x < o.x + o.w && y > o.y && y < o.y + o.h) return true;
  }
  return false;
}

function detectZone(x, y) {
  if (x < 610 && y < 620) return 'Sân Quán Rồng Lửa';
  if (x >= 560 && x <= 870 && y >= 475 && y <= 630) return 'Cầu Gỗ Qua Suối';
  if (x >= 1000 && x <= 1650 && y >= 370 && y <= 795) return 'Sân Hội Tây Bắc';
  if (x >= 960 && y < 370) return 'Rừng Trúc Sau Quán';
  if (x < 440 && y >= 680) return 'Bến Đá Suối Trong';
  return 'Đường Làng Tây Bắc';
}

export function resolveEpisodeTargetId(quest) {
  if (!quest) return 'kha_van';
  const id = String(quest.id || '');
  if (id === 'D01H06' || id === 'D01H19') return 'enemy_lead';
  if (id === 'D01H10') return 'enemy_lead';
  if (id === 'D01H14') return 'enemy_lead';
  if (id === 'D01H17') return 'huyen_co_tu';
  if (quest.encounter || quest.kind === 'battle' || quest.boss) return 'enemy_lead';
  const speakers = (quest.lines || []).map((l) => String(l[0] || ''));
  if (speakers.some((s) => /Huyền Cơ Tử/.test(s))) return 'huyen_co_tu';
  if (speakers.some((s) => /Bé Na/.test(s))) return 'be_na';
  if (speakers.some((s) => /Quán chủ/.test(s))) return 'quan_chu';
  if (speakers.some((s) => /Hà Lập|Sát thủ Hắc Ảnh|Vạn Lợi/.test(s))) return 'enemy_lead';
  return 'kha_van';
}

function enemyVisualForQuest(quest) {
  const id = String(quest?.id || '');
  if (id === 'D01H14') {
    return {
      leadName: 'Sát thủ Hắc Ảnh',
      guardName: 'Mật thám Hắc Ảnh',
      leadColors: { coat: '#1e1d26', trim: '#b83232', hair: '#121218', skin: '#d8b494' },
      guardColors: { coat: '#24232d', trim: '#9e2b2b', hair: '#15151c', skin: '#d4b090' },
      isNight: true,
    };
  }
  if (id === 'D01H10') {
    return {
      leadName: 'Đầu mục Sơn Tặc',
      guardName: 'Sơn Tặc',
      leadColors: { coat: '#52402b', trim: '#b07b38', hair: '#211913', skin: '#d9ae89' },
      guardColors: { coat: '#463726', trim: '#8f6530', hair: '#1e1712', skin: '#d4a984' },
      isNight: false,
    };
  }
  const isNight = ['D01H01', 'D01H08', 'D01H17'].includes(id);
  return {
    leadName: quest?.chapter > 1 && quest?.boss ? 'Thủ lĩnh địch' : 'Hà Lập',
    guardName: quest?.chapter > 1 ? 'Quân địch' : 'Hộ vệ Vạn Lợi',
    leadColors: { coat: '#6f2320', trim: '#e0b14b', hair: '#1d1614', skin: '#dfba98' },
    guardColors: { coat: '#543b2a', trim: '#c7923e', hair: '#211915', skin: '#deb692' },
    isNight,
  };
}

export class TopDownOverworld {
  constructor(app) {
    this.app = app;
    this.enabled = true;
    try {
      const saved = localStorage.getItem('dvkh_v10_overworld');
      if (saved === 'false') this.enabled = false;
    } catch {}
    this.zoomMode = 'near';
    this.rafId = null;
    this.lastT = 0;
    this.viewW = 412;
    this.viewH = 680;
    this.dpr = 1;
    this.bubbleTimer = null;

    this.player = {
      x: 910,
      y: 690,
      speed: 255,
      facing: 'down',
      walkPhase: 0,
      target: null,
      clickRipple: null,
    };
    this.cam = { x: this.player.x, y: this.player.y, zoom: 1.05 };
    this.joy = { active: false, startX: 0, startY: 0, curX: 0, curY: 0, moved: false, id: null };
    this.keys = new Set();

    this.mapImg = new Image();
    this.mapImg.src = './assets/images/overworld/map_ch1.webp?v=10.0.0';

    this.sparks = Array.from({ length: 20 }, () => ({
      x: 370 + (Math.random() - 0.5) * 24,
      y: 535 - Math.random() * 26,
      vy: 18 + Math.random() * 24,
      vx: (Math.random() - 0.5) * 12,
      life: Math.random(),
      size: 2 + Math.random() * 2.2,
    }));
    this.leaves = Array.from({ length: 22 }, () => ({
      x: Math.random() * WORLD_W,
      y: Math.random() * WORLD_H,
      vx: -14 - Math.random() * 16,
      vy: 8 + Math.random() * 12,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 2,
      size: 4 + Math.random() * 3.5,
      isGlow: Math.random() < 0.35,
    }));
    this.koiFish = [
      { cx: 705, cy: 105, rx: 30, ry: 15, speed: 0.7, phase: 0.2, color: '#f26532' },
      { cx: 755, cy: 135, rx: 22, ry: 13, speed: -0.6, phase: 2.1, color: '#fff4e0' },
      { cx: 265, cy: 845, rx: 42, ry: 17, speed: 0.55, phase: 1.0, color: '#f07b2e' },
      { cx: 155, cy: 875, rx: 32, ry: 14, speed: -0.65, phase: 4.2, color: '#ffd166' },
      { cx: 485, cy: 745, rx: 24, ry: 11, speed: 0.8, phase: 3.1, color: '#f26532' },
    ];

    this.mountNav5();
    this.mountStage();
    this.syncMode();
  }

  mountNav5() {
    const nav = document.getElementById('main-nav');
    if (!nav) return;
    nav.querySelectorAll('button[data-view]').forEach((btn) => {
      const v = btn.dataset.view;
      if (!VISIBLE_5_VIEWS.has(v)) {
        btn.classList.add('v10-nav-hidden');
      } else {
        btn.classList.remove('v10-nav-hidden');
        const labelEl = btn.querySelector('span:last-child');
        if (labelEl && NAV_LABELS[v]) labelEl.textContent = NAV_LABELS[v];
      }
    });

    // Sub-tab bar inserted cleanly right above <main>
    let sub = document.getElementById('v10-subnav');
    if (!sub) {
      sub = document.createElement('div');
      sub.id = 'v10-subnav';
      sub.hidden = true;
      const main = document.querySelector('main');
      if (main?.parentNode) main.parentNode.insertBefore(sub, main);
    }
    this.subnavEl = sub;
  }

  syncNavigation(view) {
    const nav = document.getElementById('main-nav');
    const parent = VIEW_TO_PARENT[view] || view;
    if (nav) {
      nav.querySelectorAll('button[data-view]').forEach((btn) => {
        if (!VISIBLE_5_VIEWS.has(btn.dataset.view)) return;
        btn.setAttribute('aria-current', btn.dataset.view === parent ? 'page' : 'false');
      });
    }
    if (!this.subnavEl) return;
    const group = NAV_GROUPS[parent];
    if (!group || view === 'battle' || view === 'title' || view === 'dialogue' || view === 'camp') {
      this.subnavEl.hidden = true;
      return;
    }
    this.subnavEl.hidden = false;
    this.subnavEl.replaceChildren();
    for (const item of group) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'v10-subtab' + (item.view === view ? ' active' : '');
      b.textContent = item.label;
      b.addEventListener('click', () => this.app.run(() => this.app.setView(item.view)));
      this.subnavEl.appendChild(b);
    }
  }

  mountStage() {
    const camp = document.getElementById('view-camp');
    if (!camp) return;
    this.campEl = camp;

    // Classic-mode toggle button (visible only when user switches to classic)
    let restoreBar = camp.querySelector('.v10-classic-restore-bar');
    if (!restoreBar) {
      restoreBar = document.createElement('div');
      restoreBar.className = 'v10-classic-restore-bar';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'v10-ow-btn';
      btn.textContent = 'Mở Bản đồ 2D';
      btn.addEventListener('click', () => this.setEnabled(true));
      restoreBar.appendChild(btn);
      camp.prepend(restoreBar);
    }

    let root = document.getElementById('v10-overworld-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'v10-overworld-root';
      root.innerHTML = `
        <canvas id="v10-overworld-canvas"></canvas>
        <div class="v10-ow-top">
          <div class="v10-ow-zone" id="v10-zone-label">Quán Rồng Lửa · Sân Hội Tây Bắc</div>
          <div class="v10-ow-btns">
            <button type="button" class="v10-ow-btn" id="v10-btn-zoom">Gần</button>
            <button type="button" class="v10-ow-btn" id="v10-btn-classic">Cổ điển</button>
          </div>
        </div>
        <div class="v10-ow-quest" id="v10-quest-card" role="button" tabindex="0">
          <div class="v10-ow-qtag" id="v10-qtag">Chính truyện · Bấm để dẫn đường</div>
          <div class="v10-ow-qtitle" id="v10-qtitle">Đang tải chương...</div>
          <div class="v10-ow-qsub" id="v10-qsub"></div>
        </div>
        <div class="v10-ow-bubble" id="v10-bubble"></div>
        <div class="v10-ow-bottom">
          <button type="button" class="v10-ow-cta" id="v10-cta-btn">Trò chuyện</button>
          <div class="v10-ow-quick" id="v10-quick-bar"></div>
        </div>
      `;
      camp.prepend(root);
    }
    this.root = root;
    this.canvas = root.querySelector('#v10-overworld-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.zoneEl = root.querySelector('#v10-zone-label');
    this.qtagEl = root.querySelector('#v10-qtag');
    this.qtitleEl = root.querySelector('#v10-qtitle');
    this.qsubEl = root.querySelector('#v10-qsub');
    this.bubbleEl = root.querySelector('#v10-bubble');
    this.ctaBtn = root.querySelector('#v10-cta-btn');
    this.quickBar = root.querySelector('#v10-quick-bar');

    root.querySelector('#v10-btn-zoom').addEventListener('click', () => {
      this.zoomMode = this.zoomMode === 'near' ? 'wide' : 'near';
      root.querySelector('#v10-btn-zoom').textContent = this.zoomMode === 'near' ? 'Gần' : 'Xa';
    });
    root.querySelector('#v10-btn-classic').addEventListener('click', () => this.setEnabled(false));
    root.querySelector('#v10-quest-card').addEventListener('click', () => this.walkToActiveQuest());
    this.ctaBtn.addEventListener('click', () => {
      const near = this.findNearestNpc(125);
      if (near) this.interactWithNpc(near);
    });

    this.bindInput();
    window.addEventListener('resize', () => this.resize());
    this.resize();
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    try { localStorage.setItem('dvkh_v10_overworld', String(this.enabled)); } catch {}
    this.syncMode();
  }

  syncMode() {
    if (!this.campEl) return;
    this.campEl.dataset.overworld = String(this.enabled);
    if (this.enabled && this.app.view === 'camp') {
      this.resize();
      this.startLoop();
    } else {
      this.stopLoop();
    }
  }

  onViewChange(view) {
    this.syncNavigation(view);
    if (view === 'camp' && this.enabled) {
      this.refreshQuestState();
      this.resize();
      this.startLoop();
    } else {
      this.stopLoop();
    }
  }

  getActiveQuest() {
    return this.app.model?.nextQuest?.() ?? null;
  }

  getNpcs() {
    const q = this.getActiveQuest();
    const ev = enemyVisualForQuest(q);
    return BASE_NPCS.map((n) => {
      if (n.id !== 'enemy_lead') return n;
      return { ...n, name: ev.leadName, colors: ev.leadColors };
    });
  }

  refreshQuestState() {
    if (!this.qtitleEl) return;
    const q = this.getActiveQuest();
    const pending = this.app.model?.session?.storyProgress?.pendingEncounter;
    const targetId = resolveEpisodeTargetId(q);
    this.activeTargetId = targetId;

    if (pending) {
      this.qtagEl.textContent = 'Trận đang dở · Bấm để vào lại';
      this.qtitleEl.textContent = q ? `${q.title}` : 'Tiếp tục trận chiến';
      this.qsubEl.textContent = 'Địch vẫn đang chờ tại Sân Hội Tây Bắc';
    } else if (q) {
      const ch = q.chapter === 21.5 ? '21B' : String(q.chapter);
      const kindLabel = q.boss ? 'Boss' : q.encounter ? 'Chiến đấu' : 'Cốt truyện';
      this.qtagEl.textContent = `Chương ${ch} · Hồi ${q.episode} (${kindLabel}) · Bấm dẫn đường`;
      this.qtitleEl.textContent = q.title;
      this.qsubEl.textContent = q.chapter > 1
        ? `${q.location} (Bản đồ vùng Ch.${ch} sẽ mở ở Giai đoạn 2)`
        : (q.objectiveText || q.location || 'Quán Rồng Lửa & Sân Hội Tây Bắc');
    } else {
      this.qtagEl.textContent = 'Đại Việt Kỳ Hiệp Truyện';
      this.qtitleEl.textContent = 'Hành trình đã khép lại';
      this.qsubEl.textContent = 'Tự do dạo Quán Rồng Lửa hoặc xem lại kết cục';
    }

    // Rebuild quick-jump chips
    const npcs = this.getNpcs();
    this.quickBar.replaceChildren();
    for (const npc of npcs) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'v10-ow-chip'
        + (npc.id === targetId ? ' target' : '')
        + (npc.isEnemy ? ' enemy' : '');
      chip.textContent = npc.id === targetId ? `${npc.name} (${q?.encounter ? '!' : '?'})` : npc.name;
      chip.addEventListener('click', () => this.walkToNpc(npc.id));
      this.quickBar.appendChild(chip);
    }
  }

  walkToActiveQuest() {
    const pending = this.app.model?.session?.storyProgress?.pendingEncounter;
    if (pending) {
      this.app.run(() => {
        this.app.clearBattle();
        this.app.model.retryEncounter();
        this.app.enterBattle();
      });
      return;
    }
    const targetId = this.activeTargetId || resolveEpisodeTargetId(this.getActiveQuest());
    this.walkToNpc(targetId);
  }

  walkToNpc(npcId) {
    const npc = this.getNpcs().find((n) => n.id === npcId);
    if (!npc) return;
    const dist = Math.hypot(this.player.x - npc.x, this.player.y - npc.y);
    if (dist < 105) {
      this.interactWithNpc(npc);
      return;
    }
    const ang = Math.atan2(this.player.y - npc.y, this.player.x - npc.x);
    this.player.target = {
      x: npc.x + Math.cos(ang) * 62,
      y: npc.y + Math.sin(ang) * 62,
      interactId: npc.id,
    };
    this.player.clickRipple = { x: npc.x, y: npc.y, t: 0 };
  }

  interactWithNpc(npc) {
    const q = this.getActiveQuest();
    const pending = this.app.model?.session?.storyProgress?.pendingEncounter;
    if (npc.id === this.activeTargetId || !q) {
      if (pending) {
        this.app.run(() => {
          this.app.clearBattle();
          this.app.model.retryEncounter();
          this.app.enterBattle();
        });
      } else {
        this.app.run(() => this.app.showMain());
      }
      return;
    }
    this.showBubble(npc.name, npc.ambient);
  }

  showBubble(speaker, text) {
    if (!this.bubbleEl) return;
    this.bubbleEl.innerHTML = `<strong>${speaker}:</strong> ${text}`;
    this.bubbleEl.classList.add('show');
    clearTimeout(this.bubbleTimer);
    this.bubbleTimer = setTimeout(() => this.bubbleEl.classList.remove('show'), 3200);
  }

  findNearestNpc(maxDist = 118) {
    let best = null;
    let bestD = maxDist;
    for (const npc of this.getNpcs()) {
      const d = Math.hypot(this.player.x - npc.x, this.player.y - npc.y);
      if (d < bestD) { bestD = d; best = npc; }
    }
    return best;
  }

  resize() {
    if (!this.root || !this.canvas) return;
    const rect = this.root.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.viewW = rect.width;
    this.viewH = rect.height;
    this.canvas.width = Math.round(this.viewW * this.dpr);
    this.canvas.height = Math.round(this.viewH * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = 'high';
  }

  targetZoom() {
    // Tuned specifically for portrait mobile screens (e.g. 412x760)
    const coverH = this.viewH / WORLD_H;
    const coverW = this.viewW / WORLD_W;
    const minFill = Math.max(coverH, coverW);
    if (this.zoomMode === 'wide') return Math.max(minFill, 0.72);
    return Math.max(minFill * 1.32, this.viewW < 600 ? 0.98 : 1.05);
  }

  screenToWorld(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    return {
      x: this.cam.x + (sx - this.viewW / 2) / this.cam.zoom,
      y: this.cam.y + (sy - this.viewH / 2) / this.cam.zoom,
    };
  }

  bindInput() {
    window.addEventListener('keydown', (e) => {
      if (this.app.view !== 'camp' || !this.enabled) return;
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        this.keys.add(k);
        this.player.target = null;
      }
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.app.view !== 'camp' || !this.enabled) return;
      this.joy.active = true;
      this.joy.moved = false;
      this.joy.id = e.pointerId;
      this.joy.startX = e.clientX;
      this.joy.startY = e.clientY;
      this.joy.curX = e.clientX;
      this.joy.curY = e.clientY;
      this.canvas.setPointerCapture?.(e.pointerId);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.joy.active || e.pointerId !== this.joy.id) return;
      this.joy.curX = e.clientX;
      this.joy.curY = e.clientY;
      if (Math.hypot(this.joy.curX - this.joy.startX, this.joy.curY - this.joy.startY) > 14) {
        this.joy.moved = true;
        this.player.target = null;
      }
    });

    const endPtr = (e) => {
      if (!this.joy.active || e.pointerId !== this.joy.id) return;
      const wasTap = !this.joy.moved;
      this.joy.active = false;
      this.joy.id = null;
      if (!wasTap) return;
      const w = this.screenToWorld(e.clientX, e.clientY);
      const hit = this.getNpcs().find((n) => Math.hypot(w.x - n.x, w.y - (n.y - 16)) < 56);
      if (hit) {
        this.walkToNpc(hit.id);
      } else {
        this.player.target = {
          x: Math.max(60, Math.min(WORLD_W - 60, w.x)),
          y: Math.max(70, Math.min(WORLD_H - 60, w.y)),
          interactId: null,
        };
        this.player.clickRipple = { x: this.player.target.x, y: this.player.target.y, t: 0 };
      }
    };
    this.canvas.addEventListener('pointerup', endPtr);
    this.canvas.addEventListener('pointercancel', endPtr);
  }

  startLoop() {
    if (this.rafId) return;
    this.lastT = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - this.lastT) / 1000);
      this.lastT = now;
      this.update(dt);
      this.render(now);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stopLoop() {
    if (!this.rafId) return;
    cancelAnimationFrame(this.rafId);
    this.rafId = null;
  }

  update(dt) {
    let dx = 0;
    let dy = 0;
    if (this.keys.has('w') || this.keys.has('arrowup')) dy -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) dy += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) dx -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) dx += 1;

    if (this.joy.active && this.joy.moved) {
      const jx = this.joy.curX - this.joy.startX;
      const jy = this.joy.curY - this.joy.startY;
      const len = Math.hypot(jx, jy);
      if (len > 8) { dx = jx / len; dy = jy / len; }
    } else if (dx === 0 && dy === 0 && this.player.target) {
      const tx = this.player.target.x - this.player.x;
      const ty = this.player.target.y - this.player.y;
      const dist = Math.hypot(tx, ty);
      if (dist < 10) {
        const iid = this.player.target.interactId;
        this.player.target = null;
        if (iid) {
          const npc = this.getNpcs().find((n) => n.id === iid);
          if (npc) this.interactWithNpc(npc);
        }
      } else {
        dx = tx / dist;
        dy = ty / dist;
      }
    }

    const mag = Math.hypot(dx, dy);
    if (mag > 0.01) {
      dx /= mag; dy /= mag;
      const nx = this.player.x + dx * this.player.speed * dt;
      const ny = this.player.y + dy * this.player.speed * dt;
      let moved = false;
      if (!isBlocked(nx, this.player.y)) { this.player.x = nx; moved = true; }
      if (!isBlocked(this.player.x, ny)) { this.player.y = ny; moved = true; }
      if (!moved && this.player.target) this.player.target = null;
      if (Math.abs(dx) > Math.abs(dy)) this.player.facing = dx > 0 ? 'right' : 'left';
      else this.player.facing = dy > 0 ? 'down' : 'up';
      this.player.walkPhase += dt * 11;
    } else {
      this.player.walkPhase = 0;
    }

    if (this.player.clickRipple) {
      this.player.clickRipple.t += dt;
      if (this.player.clickRipple.t > 0.7) this.player.clickRipple = null;
    }

    for (const s of this.sparks) {
      s.y -= s.vy * dt;
      s.x += (s.vx + Math.sin(performance.now() * 0.005 + s.life * 6) * 8) * dt;
      s.life += dt * 0.9;
      if (s.life >= 1) {
        s.x = 370 + (Math.random() - 0.5) * 20;
        s.y = 536;
        s.life = 0;
      }
    }
    for (const l of this.leaves) {
      l.x += l.vx * dt;
      l.y += l.vy * dt;
      l.rot += l.vrot * dt;
      if (l.x < -20) l.x = WORLD_W + 20;
      if (l.y > WORLD_H + 20) l.y = -20;
    }

    const tz = this.targetZoom();
    this.cam.zoom += (tz - this.cam.zoom) * Math.min(1, dt * 6);
    const halfW = (this.viewW / 2) / this.cam.zoom;
    const halfH = (this.viewH / 2) / this.cam.zoom;
    const tcx = halfW * 2 >= WORLD_W ? WORLD_W / 2 : Math.max(halfW, Math.min(WORLD_W - halfW, this.player.x));
    const tcy = halfH * 2 >= WORLD_H ? WORLD_H / 2 : Math.max(halfH, Math.min(WORLD_H - halfH, this.player.y));
    this.cam.x += (tcx - this.cam.x) * Math.min(1, dt * 7);
    this.cam.y += (tcy - this.cam.y) * Math.min(1, dt * 7);

    if (this.zoneEl) this.zoneEl.textContent = detectZone(this.player.x, this.player.y);

    const near = this.findNearestNpc(122);
    const q = this.getActiveQuest();
    if (near && this.ctaBtn) {
      const isQuestTarget = near.id === this.activeTargetId;
      const isBattle = isQuestTarget && Boolean(q?.encounter || q?.kind === 'battle');
      this.ctaBtn.classList.add('show');
      this.ctaBtn.classList.toggle('battle', isBattle);
      this.ctaBtn.textContent = isBattle
        ? `Vào trận: ${near.name}`
        : isQuestTarget
          ? `Tiếp tục chính truyện: ${near.name}`
          : `Trò chuyện: ${near.name}`;
    } else if (this.ctaBtn) {
      this.ctaBtn.classList.remove('show');
    }
  }

  drawCharacter(c, x, y, opts) {
    const { colors, facing, walkPhase = 0, small = false, hasSword = false, hasBeard = false, isPlayer = false, name, marker = null } = opts;
    const sc = small ? 0.84 : 1.0;
    const bob = Math.abs(Math.sin(walkPhase)) * 3.5;
    const stride = Math.sin(walkPhase) * 4.5;

    c.save();
    c.translate(x, y);

    if (isPlayer) {
      c.strokeStyle = 'rgba(244, 206, 108, 0.85)';
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(0, 3, 21, 9, 0, 0, Math.PI * 2);
      c.stroke();
    }

    c.fillStyle = 'rgba(15, 11, 8, 0.38)';
    c.beginPath();
    c.ellipse(0, 3, 15 * sc, 6.5 * sc, 0, 0, Math.PI * 2);
    c.fill();

    c.scale(sc, sc);
    c.translate(0, -bob);

    if (hasSword) {
      c.strokeStyle = '#332820';
      c.lineWidth = 4;
      c.lineCap = 'round';
      c.beginPath(); c.moveTo(-11, -33); c.lineTo(10, -8); c.stroke();
      c.strokeStyle = '#e5bd5a';
      c.lineWidth = 2;
      c.beginPath(); c.moveTo(-13, -31); c.lineTo(-8, -36); c.stroke();
    }

    c.fillStyle = '#241b15';
    c.beginPath();
    c.ellipse(-4.5, -1 + stride * 0.45, 4, 2.5, 0, 0, Math.PI * 2);
    c.ellipse(4.5, -1 - stride * 0.45, 4, 2.5, 0, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = colors.coat;
    c.strokeStyle = '#1b130e';
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(-11, -5);
    c.quadraticCurveTo(-12, -22, -7, -26);
    c.lineTo(7, -26);
    c.quadraticCurveTo(12, -22, 11, -5);
    c.closePath();
    c.fill();
    c.stroke();

    if (colors.apron) {
      c.fillStyle = colors.apron;
      c.fillRect(-6, -18, 12, 12);
    }
    c.fillStyle = colors.trim;
    c.fillRect(-10, -16, 20, 3.5);

    c.fillStyle = colors.coat;
    c.beginPath();
    c.ellipse(-11.5, -17 - stride * 0.3, 3.5, 6.5, 0.2, 0, Math.PI * 2);
    c.ellipse(11.5, -17 + stride * 0.3, 3.5, 6.5, -0.2, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    c.fillStyle = colors.skin;
    c.beginPath(); c.arc(0, -33, 10.5, 0, Math.PI * 2); c.fill(); c.stroke();

    c.fillStyle = colors.hair;
    c.beginPath(); c.arc(0, -35.5, 10.8, Math.PI * 0.95, Math.PI * 2.05); c.fill();
    if (!isPlayer) {
      c.beginPath(); c.arc(0, -46.5, 4.2, 0, Math.PI * 2); c.fill(); c.stroke();
    } else {
      c.beginPath();
      c.moveTo(-8, -42); c.lineTo(-3, -48); c.lineTo(2, -44); c.lineTo(7, -47); c.lineTo(9, -40);
      c.closePath(); c.fill();
    }

    if (facing !== 'up') {
      const ex = facing === 'left' ? -2.5 : facing === 'right' ? 2.5 : 0;
      c.fillStyle = '#1b1410';
      c.beginPath();
      c.arc(-3.5 + ex, -32, 1.5, 0, Math.PI * 2);
      c.arc(3.5 + ex, -32, 1.5, 0, Math.PI * 2);
      c.fill();
      if (hasBeard) {
        c.fillStyle = '#eee9df';
        c.beginPath(); c.moveTo(-5, -27); c.quadraticCurveTo(0, -17, 5, -27); c.closePath(); c.fill();
      }
    }
    c.restore();

    if (name) {
      c.save();
      c.font = '700 12px Inter, system-ui, sans-serif';
      const tw = c.measureText(name).width;
      const ny = y - (small ? 52 : 60);
      c.fillStyle = 'rgba(20, 14, 10, 0.8)';
      c.beginPath();
      if (c.roundRect) c.roundRect(x - tw / 2 - 7, ny - 10, tw + 14, 19, 9);
      else c.rect(x - tw / 2 - 7, ny - 10, tw + 14, 19);
      c.fill();
      c.strokeStyle = isPlayer ? '#f2c45a' : (marker === 'battle' ? '#e65a4f' : 'rgba(242,196,90,0.45)');
      c.lineWidth = 1;
      c.stroke();
      c.fillStyle = isPlayer ? '#ffe59c' : (marker === 'battle' ? '#ffcdc7' : '#f8f0df');
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(name, x, ny);
      c.restore();
    }

    if (marker) {
      const floatY = y - (small ? 76 : 84) + Math.sin(performance.now() * 0.005 + x) * 4;
      c.save();
      c.beginPath(); c.arc(x, floatY, 11, 0, Math.PI * 2);
      c.fillStyle = marker === 'battle' ? '#b82e26' : '#d69c2f';
      c.fill();
      c.strokeStyle = '#fff5dc';
      c.lineWidth = 2;
      c.stroke();
      c.fillStyle = '#fff8eb';
      c.font = '800 13px Inter, system-ui, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(marker === 'battle' ? '!' : '?', x, floatY + 0.5);
      c.restore();
    }
  }

  render(t) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.viewW, this.viewH);
    ctx.fillStyle = '#17120e';
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    ctx.save();
    ctx.translate(this.viewW / 2, this.viewH / 2);
    ctx.scale(this.cam.zoom, this.cam.zoom);
    ctx.translate(-this.cam.x, -this.cam.y);

    if (this.mapImg.complete && this.mapImg.naturalWidth > 0) {
      ctx.drawImage(this.mapImg, 0, 0, WORLD_W, WORLD_H);
    }

    // Destination ripple
    if (this.player.clickRipple) {
      const p = this.player.clickRipple.t / 0.7;
      ctx.save();
      ctx.strokeStyle = `rgba(242, 196, 90, ${1 - p})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(this.player.clickRipple.x, this.player.clickRipple.y, 12 + p * 26, 6 + p * 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Koi fish
    for (const f of this.koiFish) {
      const ang = t * 0.001 * f.speed + f.phase;
      const fx = f.cx + Math.cos(ang) * f.rx;
      const fy = f.cy + Math.sin(ang) * f.ry;
      const dir = Math.atan2(Math.cos(ang) * f.ry * f.speed, -Math.sin(ang) * f.rx * f.speed);
      ctx.save();
      ctx.translate(fx, fy); ctx.rotate(dir);
      ctx.fillStyle = f.color; ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.ellipse(0, 0, 7, 2.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-11, -3); ctx.lineTo(-11, 3); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // Waterfall ripples
    const spots = [{ x: 830, y: 240, r: 28 }, { x: 525, y: 710, r: 26 }, { x: 760, y: 345, r: 20 }];
    for (let i = 0; i < spots.length; i++) {
      const ws = spots[i];
      const phase = ((t * 0.0014 + i * 0.35) % 1);
      ctx.save();
      ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - phase) * 0.55})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(ws.x, ws.y, ws.r * (0.45 + phase * 0.8), ws.r * 0.38 * (0.45 + phase * 0.8), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Campfire at Quán Rồng Lửa
    const fx = 370;
    const fy = 534;
    const pulse = 0.88 + Math.sin(t * 0.012) * 0.12;
    const sway = Math.sin(t * 0.016) * 3.5;
    ctx.save();
    const glow = ctx.createRadialGradient(fx, fy - 4, 4, fx, fy - 4, 82 * pulse);
    glow.addColorStop(0, 'rgba(255, 165, 50, 0.52)');
    glow.addColorStop(0.5, 'rgba(240, 100, 30, 0.2)');
    glow.addColorStop(1, 'rgba(240, 100, 30, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(fx, fy - 4, 82 * pulse, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8531e';
    ctx.beginPath();
    ctx.moveTo(fx - 13, fy + 2);
    ctx.quadraticCurveTo(fx - 14, fy - 18, fx + sway, fy - 32 * pulse);
    ctx.quadraticCurveTo(fx + 14, fy - 18, fx + 13, fy + 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd15c';
    ctx.beginPath();
    ctx.moveTo(fx - 7, fy + 1);
    ctx.quadraticCurveTo(fx - 7, fy - 12, fx + sway * 0.6, fy - 21 * pulse);
    ctx.quadraticCurveTo(fx + 7, fy - 12, fx + 7, fy + 1);
    ctx.closePath(); ctx.fill();
    for (const s of this.sparks) {
      ctx.fillStyle = `rgba(255, 200, 90, ${1 - s.life})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.size * (1 - s.life * 0.5), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // Leaves & motes
    for (const l of this.leaves) {
      ctx.save();
      ctx.translate(l.x, l.y); ctx.rotate(l.rot);
      ctx.fillStyle = l.isGlow ? 'rgba(255, 236, 168, 0.55)' : 'rgba(84, 152, 62, 0.72)';
      ctx.beginPath();
      if (l.isGlow) ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
      else ctx.ellipse(0, 0, l.size, l.size * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Y-sorted characters
    const q = this.getActiveQuest();
    const ev = enemyVisualForQuest(q);
    const isBattleTarget = Boolean(q?.encounter || q?.kind === 'battle' || this.app.model?.session?.storyProgress?.pendingEncounter);
    const npcs = this.getNpcs();

    const actors = [
      {
        y: this.player.y,
        draw: () => this.drawCharacter(ctx, this.player.x, this.player.y, {
          colors: { coat: '#2b313a', trim: '#c7a46b', hair: '#191615', skin: '#e8c29e' },
          facing: this.player.facing,
          walkPhase: this.player.walkPhase,
          isPlayer: true,
          name: 'Trần Phong',
        }),
      },
      ...npcs.map((npc) => ({
        y: npc.y,
        draw: () => this.drawCharacter(ctx, npc.x, npc.y, {
          colors: npc.colors,
          facing: npc.facing,
          small: npc.small,
          hasSword: npc.hasSword,
          hasBeard: npc.hasBeard,
          name: npc.name,
          marker: npc.id === this.activeTargetId ? (isBattleTarget ? 'battle' : 'quest') : null,
        }),
      })),
      {
        y: 552,
        draw: () => this.drawCharacter(ctx, 1245, 552, { colors: ev.guardColors, facing: 'left', name: ev.guardName }),
      },
      {
        y: 553,
        draw: () => this.drawCharacter(ctx, 1425, 553, { colors: ev.guardColors, facing: 'left', name: ev.guardName }),
      },
    ];
    actors.sort((a, b) => a.y - b.y);
    for (const a of actors) a.draw();

    // Subtle night tint for evening/night episodes
    if (ev.isNight) {
      ctx.fillStyle = 'rgba(18, 28, 56, 0.22)';
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    }

    ctx.restore();

    // Virtual joystick overlay while dragging
    if (this.joy.active && this.joy.moved) {
      const rect = this.canvas.getBoundingClientRect();
      const sx = this.joy.startX - rect.left;
      const sy = this.joy.startY - rect.top;
      const cx = this.joy.curX - rect.left;
      const cy = this.joy.curY - rect.top;
      const dx = cx - sx;
      const dy = cy - sy;
      const maxR = 44;
      const dist = Math.hypot(dx, dy);
      const kx = sx + (dist > maxR ? (dx / dist) * maxR : dx);
      const ky = sy + (dist > maxR ? (dy / dist) * maxR : dy);
      ctx.save();
      ctx.strokeStyle = 'rgba(242, 196, 90, 0.55)';
      ctx.fillStyle = 'rgba(20, 15, 11, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(sx, sy, maxR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(242, 196, 90, 0.85)';
      ctx.beginPath(); ctx.arc(kx, ky, 16, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
}

export function mountTopDownOverworld(app) {
  if (typeof document === 'undefined' || !document.getElementById('view-camp')) return null;
  return new TopDownOverworld(app);
}
