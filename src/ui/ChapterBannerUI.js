/**
 * Chapter Title Card Banner (v9.6.0):
 * Replaces all long video/canvas cutscenes with a clean, dramatic wuxia title card
 * displayed whenever the player enters a new chapter:
 *   "Chapter <number>"
 *   "<Chapter Name>"
 * Auto-dismisses smoothly after ~2.4s or immediately on tap/click/key.
 */

export function formatChapterNumber(chapter) {
  if (chapter === 21.5 || String(chapter) === '21.5') return '21B';
  return String(chapter ?? 1);
}

export function cleanChapterName(rawTitle = '') {
  return String(rawTitle || '')
    .replace(/^Chương\s+[0-9A-Za-z.]+\s*[·:\-–—]\s*/i, '')
    .replace(/^Chapter\s+[0-9A-Za-z.]+\s*[·:\-–—]\s*/i, '')
    .trim();
}

export function formatChapterBannerText(chapter, rawTitle = '') {
  const num = formatChapterNumber(chapter);
  const title = cleanChapterName(rawTitle);
  return {
    label: `Chapter ${num}`,
    title: title || `Hồi mở đầu`
  };
}

export class ChapterBannerUI {
  constructor(sound = null) {
    this.sound = sound;
    this._timer = null;
    this._onDone = null;
    this._active = false;
    this._boundDismiss = () => this.dismiss();
    this._boundKey = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.dismiss();
      }
    };
  }

  show({ chapter, chapterTitle, durationMs = 2400, onDone = null } = {}) {
    this.dismiss(true);
    const { label, title } = formatChapterBannerText(chapter, chapterTitle);
    const modal = typeof document !== 'undefined' ? document.getElementById('chapter-banner-modal') : null;
    if (!modal) {
      onDone?.();
      return { label, title, shown: false };
    }
    const labelEl = document.getElementById('chapter-banner-number');
    const titleEl = document.getElementById('chapter-banner-title');
    if (labelEl) labelEl.textContent = label;
    if (titleEl) titleEl.textContent = title;

    this._onDone = onDone;
    this._active = true;
    modal.hidden = false;
    modal.classList.remove('is-leaving');
    modal.classList.add('is-visible');
    modal.addEventListener('click', this._boundDismiss, { once: true });
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', this._boundKey);
    }
    try {
      this.sound?.sfx?.('levelup');
    } catch {
      /* optional audio */
    }
    this._timer = setTimeout(() => this.dismiss(), Math.max(800, Number(durationMs) || 2400));
    return { label, title, shown: true };
  }

  dismiss(silent = false) {
    if (this._timer) {
      clearTimeout(this._timer);
      this._timer = null;
    }
    const modal = typeof document !== 'undefined' ? document.getElementById('chapter-banner-modal') : null;
    if (modal) {
      modal.removeEventListener('click', this._boundDismiss);
      modal.classList.remove('is-visible');
      modal.hidden = true;
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this._boundKey);
    }
    const cb = this._onDone;
    this._onDone = null;
    const wasActive = this._active;
    this._active = false;
    if (!silent && wasActive && typeof cb === 'function') cb();
  }
}
