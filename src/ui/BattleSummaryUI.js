/**
 * Post-Battle MVP & Horizontal Bar Chart Summary (Sát thương / Hồi máu / Chống chịu).
 */

export function computeMvp(statistics = []) {
  const home = statistics.filter((s) => s.team === 'home');
  if (!home.length) return null;
  let best = null;
  let bestScore = -1;
  for (const s of home) {
    const tanked = (s.damageTaken ?? 0) + (s.absorbed ?? 0);
    const score =
      (s.damage ?? 0) +
      (s.healing ?? 0) * 1.15 +
      tanked * 0.45 +
      (s.kills ?? 0) * 280 +
      (s.ultimates ?? 0) * 120;
    if (score > bestScore) {
      bestScore = score;
      best = s;
    }
  }
  return best ? { ...best, score: Math.round(bestScore) } : null;
}

const el = (tag, text, cls) => {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  if (cls) n.className = cls;
  return n;
};

const fmt = (v) => Math.ceil(v ?? 0).toLocaleString('vi-VN');

export function buildBattleSummary(statistics = []) {
  const root = el('div', undefined, 'battle-summary-wrap');
  const mvp = computeMvp(statistics);

  const maxDmg = Math.max(1, ...statistics.map((s) => s.damage ?? 0));
  const maxHeal = Math.max(1, ...statistics.map((s) => s.healing ?? 0));
  const maxTank = Math.max(1, ...statistics.map((s) => (s.damageTaken ?? 0) + (s.absorbed ?? 0)));

  if (mvp) {
    const tanked = (mvp.damageTaken ?? 0) + (mvp.absorbed ?? 0);
    const banner = el('div', undefined, 'battle-mvp-banner');
    banner.append(
      el('span', '★ MVP', 'battle-mvp-crown'),
      el('strong', `${mvp.name}`, 'battle-mvp-name'),
      el(
        'span',
        `ST ${fmt(mvp.damage)} · Hồi ${fmt(mvp.healing)} · Chịu ${fmt(tanked)} · Hạ ${mvp.kills ?? 0} · Nộ ${mvp.ultimates ?? 0}`,
        'battle-mvp-metrics'
      )
    );
    root.append(banner);
  }

  const renderGroup = (title, teamKey) => {
    const rows = statistics
      .filter((s) => s.team === teamKey)
      .sort((a, b) => (b.damage ?? 0) + (b.healing ?? 0) - ((a.damage ?? 0) + (a.healing ?? 0)));
    if (!rows.length) return null;

    const sec = el('div', undefined, `battle-meter-group team-${teamKey}`);
    sec.append(el('h4', title, 'battle-meter-title'));

    for (const s of rows) {
      const tanked = (s.damageTaken ?? 0) + (s.absorbed ?? 0);
      const isMvp = mvp && s.id === mvp.id && s.team === 'home';
      const card = el('div', undefined, `battle-meter-row${isMvp ? ' is-mvp' : ''}${s.alive === false ? ' is-fallen' : ''}`);

      const head = el('div', undefined, 'battle-meter-head');
      const nameWrap = el('div', undefined, 'battle-meter-name');
      nameWrap.append(el('strong', s.name));
      if (isMvp) nameWrap.append(el('span', '★ MVP', 'battle-mvp-pill'));
      if (s.alive === false) nameWrap.append(el('span', 'Đã hạ', 'battle-fallen-pill'));
      head.append(
        nameWrap,
        el('span', `Hạ ${s.kills ?? 0} · Tuyệt kỹ ${s.ultimates ?? 0}`, 'battle-meter-sub')
      );
      card.append(head);

      const bars = el('div', undefined, 'battle-meter-bars');
      const addBar = (label, value, max, cls) => {
        if (value <= 0 && cls !== 'bar-dmg') return;
        const pct = Math.max(value > 0 ? 4 : 0, Math.min(100, Math.round((value / max) * 100)));
        const row = el('div', undefined, 'meter-line');
        row.append(el('span', label, 'meter-label'));
        const track = el('div', undefined, 'meter-track');
        const fill = el('div', undefined, `meter-fill ${cls}`);
        fill.style.width = `${pct}%`;
        track.append(fill);
        row.append(track, el('span', fmt(value), 'meter-val'));
        bars.append(row);
      };

      addBar('ST', s.damage ?? 0, maxDmg, 'bar-dmg');
      addBar('Hồi', s.healing ?? 0, maxHeal, 'bar-heal');
      addBar('Chịu', tanked, maxTank, 'bar-tank');

      card.append(bars);
      sec.append(card);
    }
    return sec;
  };

  const columns = el('div', undefined, 'battle-meter-columns');
  const homeSec = renderGroup('Đội hình Phe Ta', 'home');
  const enemySec = renderGroup('Đội hình Phe Địch', 'enemy');
  if (homeSec) columns.append(homeSec);
  if (enemySec) columns.append(enemySec);
  root.append(columns);

  // Preserve accessible tabular breakdown inside a collapsible details block
  const details = document.createElement('details');
  details.className = 'battle-raw-table';
  details.append(el('summary', 'Xem bảng số liệu chi tiết'));
  const table = el('table');
  const head = el('thead');
  const header = el('tr');
  for (const title of ['Nhân vật', 'Sát thương', 'Hồi máu', 'Chống chịu', 'Hạ gục', 'Tuyệt kỹ']) {
    header.append(el('th', title));
  }
  head.append(header);
  table.append(head);
  const body = el('tbody');
  for (const stat of statistics) {
    const row = el('tr');
    const tanked = (stat.damageTaken ?? 0) + (stat.absorbed ?? 0);
    for (const value of [
      stat.name,
      Math.ceil(stat.damage ?? 0),
      Math.ceil(stat.healing ?? 0),
      Math.ceil(tanked),
      stat.kills ?? 0,
      stat.ultimates ?? 0
    ]) {
      row.append(el('td', String(value)));
    }
    body.append(row);
  }
  table.append(body);
  details.append(table);
  root.append(details);

  return root;
}
