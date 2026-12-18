/**
 * Cinematic Cutscene Player (V7.2):
 * Plays automatically when Trần Phong shatters Cao Lệ's «Kim Cang Bất Hoại» shield & defeats him (D22H16).
 * - Tries to play `assets/video/cutscene_pha_khien_cao_le.mp4` if present in the repo.
 * - Falls back seamlessly to a 10-second 60fps Canvas Cinematic Cutscene (4 dramatic acts with
 *   parallax Chi Lăng twilight storm, Golden Vajra Dome vs Crimson-Gold Dragon Palm clash,
 *   slow-mo shield shatter explosion, subtitles & WebAudio SFX).
 */
export class CutscenePlayer {
  constructor(sound = null) {
    this.sound = sound;
    this.raf = null;
    this.running = false;
    this.onDone = null;
  }

  playCaoLeDefeat(onDone = null) {
    this.stop();
    this.onDone = onDone;
    const modal = document.getElementById('cutscene-modal');
    const video = document.getElementById('cutscene-video');
    const canvas = document.getElementById('cutscene-canvas');
    const skipBtn = document.getElementById('btn-cutscene-skip');
    if (!modal || !canvas) {
      onDone?.();
      return;
    }

    modal.hidden = false;
    this.running = true;
    const finish = () => {
      if (!this.running) return;
      this.stop();
      modal.hidden = true;
      this.onDone?.();
    };
    if (skipBtn) skipBtn.onclick = finish;

    // Try real MP4 video first; fallback to cinematic canvas if missing/unplayable
    if (video) {
      video.hidden = true;
      canvas.hidden = false;
      const src = 'assets/video/cutscene_pha_khien_cao_le.mp4';
      fetch(src, { method: 'HEAD' })
        .then((res) => {
          if (!this.running) return;
          if (res.ok) {
            canvas.hidden = true;
            video.hidden = false;
            video.src = src;
            video.currentTime = 0;
            video.onended = finish;
            video.onerror = () => {
              video.hidden = true;
              canvas.hidden = false;
              this._runCanvasCutscene(canvas, finish);
            };
            video.play().catch(() => {
              video.hidden = true;
              canvas.hidden = false;
              this._runCanvasCutscene(canvas, finish);
            });
          } else {
            this._runCanvasCutscene(canvas, finish);
          }
        })
        .catch(() => {
          if (this.running) this._runCanvasCutscene(canvas, finish);
        });
    } else {
      this._runCanvasCutscene(canvas, finish);
    }
  }

  stop() {
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = null;
    const video = document.getElementById('cutscene-video');
    if (video) {
      try { video.pause(); video.removeAttribute('src'); video.load(); } catch {}
    }
  }

  _runCanvasCutscene(canvas, finish) {
    const ctx = canvas.getContext('2d');
    const W = (canvas.width = 720);
    const H = (canvas.height = 420);
    const TOTAL = 10.5;
    const start = performance.now();
    const subEl = document.getElementById('cutscene-subtitle');
    const titleEl = document.getElementById('cutscene-title');
    let shatteredSfxPlayed = false;

    const shards = Array.from({ length: 42 }, (_, i) => ({
      a: (i / 42) * Math.PI * 2 + (i % 3) * 0.12,
      spd: 140 + (i % 7) * 55,
      size: 7 + (i % 5) * 4,
      rot: i * 0.7
    }));
    const embers = Array.from({ length: 36 }, (_, i) => ({
      x: (i * 73) % W,
      y: (i * 41) % H,
      r: 1.5 + (i % 3),
      vx: -30 - (i % 5) * 14,
      vy: -12 - (i % 4) * 8
    }));

    const frame = (now) => {
      if (!this.running) return;
      const t = (now - start) / 1000;
      if (t >= TOTAL) {
        finish();
        return;
      }

      // Dramatic Chi Lăng twilight storm sky
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#120b18');
      sky.addColorStop(0.55, '#33151d');
      sky.addColorStop(1, '#1a110e');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Mountain silhouettes
      ctx.fillStyle = '#0f0a0e';
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, 290);
      ctx.lineTo(130, 215);
      ctx.lineTo(260, 275);
      ctx.lineTo(410, 195);
      ctx.lineTo(560, 260);
      ctx.lineTo(W, 210);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // Ground
      ctx.fillStyle = '#1c1411';
      ctx.fillRect(0, 325, W, H - 325);

      // Screen shake during clash (3.2s..6.8s) and shatter (6.8s..7.8s)
      ctx.save();
      let shake = 0;
      if (t >= 3.0 && t < 6.8) shake = 4 + ((t - 3.0) / 3.8) * 6;
      else if (t >= 6.8 && t < 7.8) shake = 16 * (1 - (t - 6.8));
      if (shake > 0) {
        ctx.translate((Math.random() - 0.5) * shake * 2, (Math.random() - 0.5) * shake * 2);
      }

      // Floating embers
      ctx.fillStyle = '#ff9f43';
      for (const e of embers) {
        const ex = (e.x + e.vx * t + W * 20) % W;
        const ey = (e.y + e.vy * t + H * 20) % H;
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.arc(ex, ey, e.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Fighter positions
      const heroX = t < 2.2 ? 155 : t < 3.0 ? 155 + (t - 2.2) * 55 : 200;
      const heroY = 278;
      const bossX = t < 6.8 ? 525 : Math.min(640, 525 + (t - 6.8) * 145);
      const bossY = 274;

      // Draw Hero silhouette + Crimson-Gold aura (Trần Phong)
      ctx.save();
      const heroAura = ctx.createRadialGradient(heroX, heroY - 20, 8, heroX, heroY - 20, t >= 2.2 ? 95 : 50);
      heroAura.addColorStop(0, 'rgba(255, 195, 70, 0.85)');
      heroAura.addColorStop(0.5, 'rgba(235, 50, 45, 0.45)');
      heroAura.addColorStop(1, 'rgba(235, 50, 45, 0)');
      ctx.fillStyle = heroAura;
      ctx.beginPath();
      ctx.arc(heroX, heroY - 20, 95, 0, Math.PI * 2);
      ctx.fill();
      // Stylized martial artist figure
      ctx.fillStyle = '#1b4a56';
      ctx.beginPath();
      ctx.roundRect(heroX - 18, heroY - 52, 36, 58, 8);
      ctx.fill();
      ctx.fillStyle = '#f1c79b';
      ctx.beginPath();
      ctx.arc(heroX, heroY - 66, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(heroX + 10, heroY - 38);
      ctx.lineTo(heroX + 46, heroY - 32);
      ctx.stroke();
      ctx.restore();

      // Draw Boss silhouette (Cao Lệ)
      ctx.save();
      if (t >= 7.2) {
        ctx.translate(bossX, bossY);
        ctx.rotate(Math.min(0.65, (t - 7.2) * 0.55));
        ctx.translate(-bossX, -bossY);
      }
      ctx.fillStyle = '#4a1b1b';
      ctx.beginPath();
      ctx.roundRect(bossX - 24, bossY - 64, 48, 70, 10);
      ctx.fill();
      ctx.strokeStyle = '#d4a348';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#e5bc96';
      ctx.beginPath();
      ctx.arc(bossX, bossY - 78, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // ACT 1 & 2 & 3 (0.0s .. 6.8s): Cao Lệ's Massive Golden Vajra Dome (Kim Cang Bất Hoại)
      if (t < 6.8) {
        const domeR = 88 + Math.sin(t * 7) * 3;
        ctx.save();
        const domeGrad = ctx.createRadialGradient(bossX, bossY - 28, 12, bossX, bossY - 28, domeR);
        domeGrad.addColorStop(0, 'rgba(255, 238, 150, 0.14)');
        domeGrad.addColorStop(0.75, 'rgba(255, 195, 55, 0.36)');
        domeGrad.addColorStop(1, 'rgba(255, 224, 110, 0.92)');
        ctx.fillStyle = domeGrad;
        ctx.beginPath();
        ctx.arc(bossX, bossY - 28, domeR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffe58f';
        ctx.lineWidth = 4;
        ctx.stroke();
        // Rotating rune ring
        ctx.strokeStyle = 'rgba(255, 245, 200, 0.75)';
        ctx.lineWidth = 2;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.arc(bossX, bossY - 28, domeR + 10, t * 2, t * 2 + Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Cracks spreading during heavy clash (4.8s .. 6.8s)
        if (t >= 4.8) {
          const crackCount = Math.min(8, Math.floor((t - 4.8) * 5) + 2);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.6;
          for (let c = 0; c < crackCount; c++) {
            const ang = Math.PI + (c - crackCount / 2) * 0.28;
            ctx.beginPath();
            ctx.moveTo(bossX - domeR * 0.92, bossY - 28);
            ctx.lineTo(bossX + Math.cos(ang) * domeR * 0.35, bossY - 28 + Math.sin(ang) * domeR * 0.45);
            ctx.lineTo(bossX + Math.cos(ang + 0.18) * domeR * 0.78, bossY - 28 + Math.sin(ang + 0.18) * domeR * 0.78);
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      // ACT 3 (3.0s .. 6.8s): EPIC BEAM CLASH — Phá Quân Bàn Nhược vs Kim Cang Bất Hoại!
      if (t >= 3.0 && t < 6.8) {
        const clashProg = (t - 3.0) / 3.8;
        const clashX = 355 + Math.sin(t * 22) * 14 + clashProg * 72;
        const beamY = 248;
        // Crimson-Gold Dragon Palm Beam from Trần Phong
        const grad = ctx.createLinearGradient(heroX + 35, beamY, clashX, beamY);
        grad.addColorStop(0, '#ff2e2e');
        grad.addColorStop(0.6, '#ff8c24');
        grad.addColorStop(1, '#fff6b0');
        ctx.save();
        ctx.shadowColor = '#ff4d2e';
        ctx.shadowBlur = 24;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 26 + Math.sin(t * 30) * 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(heroX + 36, beamY);
        ctx.lineTo(clashX, beamY);
        ctx.stroke();
        // Hot white core
        ctx.strokeStyle = '#fff9d6';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(heroX + 36, beamY);
        ctx.lineTo(clashX, beamY);
        ctx.stroke();
        // Explosive clash sphere
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(clashX, beamY, 22 + Math.sin(t * 36) * 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // ACT 4 (6.8s .. 10.5s): GOLDEN SHIELD SHATTER EXPLOSION!
      if (t >= 6.8) {
        if (!shatteredSfxPlayed) {
          shatteredSfxPlayed = true;
          try { this.sound?.play?.('breakthrough'); } catch {}
        }
        const st = t - 6.8;
        // White-gold shockwave flash
        if (st < 0.45) {
          ctx.fillStyle = `rgba(255, 248, 210, ${(1 - st / 0.45) * 0.85})`;
          ctx.fillRect(0, 0, W, H);
        }
        // Expanding golden shock rings
        for (const mult of [1, 1.45]) {
          const r = 30 + st * 280 * mult;
          ctx.strokeStyle = `rgba(255, 209, 102, ${Math.max(0, 1 - st * 0.7)})`;
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.arc(525, 246, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        // 42 Shattered golden Vajra shards flying outward
        for (const s of shards) {
          const sx = 525 + Math.cos(s.a) * s.spd * st;
          const sy = 246 + Math.sin(s.a) * s.spd * st + st * st * 48;
          const alpha = Math.max(0, 1 - st / 2.6);
          if (alpha <= 0) continue;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(sx, sy);
          ctx.rotate(s.rot + st * 7);
          ctx.fillStyle = '#ffd166';
          ctx.strokeStyle = '#fff9d6';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, -s.size);
          ctx.lineTo(s.size * 0.7, s.size * 0.6);
          ctx.lineTo(-s.size * 0.7, s.size * 0.4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }
      ctx.restore();

      // Cinematic film letterbox bars
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, 34);
      ctx.fillRect(0, H - 34, W, 34);

      // Update subtitles & title per act
      if (titleEl) {
        titleEl.textContent = t < 3.0
          ? 'CHI LĂNG · KIM CANG BẤT HOẠI'
          : t < 6.8
            ? 'TUYỆT THẾ ĐỐI KHÁNG · PHÁ QUÂN vs KIM CANG'
            : 'PHÁ VỠ KIM CANG · ĐẠI THẮNG CAO LỆ';
      }
      if (subEl) {
        if (t < 2.4) subEl.textContent = 'Cao Lệ: "Kim Cang Bất Hoại đao thương bất nhập! Ngươi lấy gì phá được ta?!"';
        else if (t < 4.8) subEl.textContent = 'Trần Phong: "Ngươi không hề hay biết... ta đã lên Tản Viên lĩnh hội PHÁ QUÂN BÀN NHƯỢC CHƯỞNG!"';
        else if (t < 6.8) subEl.textContent = 'Kình lực Đỏ-Vàng xoáy thẳng vào mắt trận Kim Cang — hai luồng tuyệt thế giằng co rung chuyển Chi Lăng!';
        else if (t < 8.6) subEl.textContent = 'RẮC!! Đại Khiên Kim Cang Bất Hoại vỡ tan tành! Cao Lệ kinh hãi bật ngược ra sau!';
        else subEl.textContent = 'Trận quyết chiến Chi Lăng ngã ngũ — Đại tướng Cao Lệ bại trận trước tuyệt học Thỉnh Võ của Trần Phong!';
      }

      this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }

  playHuyetSatFall(onDone = null) {
    this._playCanvasStoryCutscene(onDone, 9.0, (ctx, W, H, t, titleEl, subEl, state) => {
      // Crimson Blood-Moon breaking into Jade-Gold Chi Lăng Dawn
      const breakP = Math.min(1, Math.max(0, (t - 4.2) / 3.2));
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, breakP < 0.5 ? '#1c060c' : '#1b1d36');
      sky.addColorStop(0.55, breakP < 0.5 ? '#59111b' : '#7a3529');
      sky.addColorStop(1, breakP < 0.5 ? '#26080c' : '#d69945');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Shattering Blood Altar sigil at center
      const cx = W / 2, cy = H * 0.48;
      if (t < 5.0) {
        const pulse = 1 + Math.sin(t * 9) * 0.08;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - Math.max(0, (t - 3.6) / 1.4));
        ctx.strokeStyle = '#ff3b4a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, 86 * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#ff8a75';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 58 * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (t >= 3.8) {
        if (!state.sfx1) {
          state.sfx1 = true;
          try { this.sound?.play?.('breakthrough'); } catch {}
        }
        const st = t - 3.8;
        if (st < 0.45) {
          ctx.fillStyle = `rgba(255, 240, 200, ${(1 - st / 0.45) * 0.8})`;
          ctx.fillRect(0, 0, W, H);
        }
        ctx.save();
        ctx.strokeStyle = `rgba(255, 224, 130, ${Math.max(0, 1 - st * 0.45)})`;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(cx, cy, 24 + st * 210, 0, Math.PI * 2);
        ctx.stroke();
        // Rising purified jade-gold embers
        for (let i = 0; i < 28; i++) {
          const ex = (i * 59 + st * 24) % W;
          const ey = H - ((i * 37 + st * 95) % (H + 40));
          ctx.fillStyle = i % 2 ? '#ffe18a' : '#8ef5d4';
          ctx.globalAlpha = 0.78;
          ctx.beginPath();
          ctx.arc(ex, ey, 2 + (i % 3), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (titleEl) {
        titleEl.textContent = t < 3.8
          ? 'CHI LĂNG · HUYẾT ĐÀN SỤP ĐỔ'
          : 'HẮC ÁM TAN BIẾN · DIỆT TRỪ HUYẾT SÁT';
      }
      if (subEl) {
        if (t < 3.6) subEl.textContent = 'Huyết Sát Tôn Giả: "Không thể nào! Huyết Đàn trăm năm của ta... lại vỡ nát dưới tay đám hậu bối?!"';
        else if (t < 6.4) subEl.textContent = 'Ánh bình minh Đại Việt xuyên thủng màn huyết vụ — tà trận Huyết Sát Giáo tan thành tro bụi!';
        else subEl.textContent = 'Trần Phong thu binh khí, hướng ánh mắt về đỉnh Chi Lăng: "Chỉ còn lại một mình ngươi, Cao Lệ!"';
      }
    });
  }

  playGrandFinale(onDone = null) {
    this._playCanvasStoryCutscene(onDone, 9.5, (ctx, W, H, t, titleEl, subEl, state) => {
      if (!state.sfx1 && t >= 0.4) {
        state.sfx1 = true;
        try { this.sound?.play?.('victory'); } catch {}
      }
      // Golden Thăng Long autumn sunrise
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#183847');
      sky.addColorStop(0.5, '#c97b36');
      sky.addColorStop(1, '#f7d688');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Radiant rising sun
      const sunY = H * 0.72 - Math.min(1, t / 4.5) * 95;
      const sunG = ctx.createRadialGradient(W / 2, sunY, 10, W / 2, sunY, 175);
      sunG.addColorStop(0, '#fff9d6');
      sunG.addColorStop(0.45, 'rgba(255, 214, 112, 0.7)');
      sunG.addColorStop(1, 'rgba(255, 180, 72, 0)');
      ctx.fillStyle = sunG;
      ctx.beginPath();
      ctx.arc(W / 2, sunY, 175, 0, Math.PI * 2);
      ctx.fill();

      // Mountain silhouettes of Đại Việt
      ctx.fillStyle = '#1b3530';
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, H * 0.74);
      ctx.lineTo(W * 0.22, H * 0.62);
      ctx.lineTo(W * 0.46, H * 0.72);
      ctx.lineTo(W * 0.74, H * 0.58);
      ctx.lineTo(W, H * 0.7);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // Floating celebratory sky lanterns
      for (let i = 0; i < 22; i++) {
        const lx = ((i * 79 + Math.sin(t + i) * 14) % (W - 40)) + 20;
        const ly = H - ((t * (28 + (i % 4) * 9) + i * 33) % (H + 40));
        ctx.save();
        ctx.fillStyle = '#ffe599';
        ctx.shadowColor = '#ffaa33';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.ellipse(lx, ly, 5, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Calligraphic crest fade-in
      if (t >= 3.2) {
        const alpha = Math.min(1, (t - 3.2) / 1.4);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fff8e1';
        ctx.font = '800 30px "Be Vietnam Pro", serif';
        ctx.fillText('ĐẠI VIỆT KỲ HIỆP TRUYỆN', W / 2, H * 0.42);
        ctx.fillStyle = '#ffe18a';
        ctx.font = '600 15px "Be Vietnam Pro", sans-serif';
        ctx.fillText('Sơn hà thái bình · Nghĩa khí lưu truyền thiên thu', W / 2, H * 0.52);
        ctx.restore();
      }

      if (titleEl) {
        titleEl.textContent = t < 4.5
          ? 'THĂNG LONG BÌNH MINH · KHẢI HOÀN'
          : 'ĐẠI KẾT CỤC · ĐẠI VIỆT KỲ HIỆP TRUYỆN';
      }
      if (subEl) {
        if (t < 3.4) subEl.textContent = 'Tiếng trống chiến tranh đã lùi xa — khắp kinh thành Thăng Long rực sáng ánh đèn trời mừng ngày thái bình.';
        else if (t < 6.6) subEl.textContent = 'Trần Phong cùng Mai Tước, Lôi Nam, Kha Vân và bằng hữu nâng chén giữa gió thu Đại Việt.';
        else subEl.textContent = 'Dù ở lại giang hồ hay mang ký ức trở về, khúc tráng ca Đại Việt Kỳ Hiệp sẽ mãi còn vang vọng.';
      }
    });
  }

  _playCanvasStoryCutscene(onDone, totalDuration, paintFn) {
    this.stop();
    this.onDone = onDone;
    const modal = document.getElementById('cutscene-modal');
    const video = document.getElementById('cutscene-video');
    const canvas = document.getElementById('cutscene-canvas');
    const skipBtn = document.getElementById('btn-cutscene-skip');
    if (!modal || !canvas) {
      onDone?.();
      return;
    }
    if (video) video.hidden = true;
    canvas.hidden = false;
    modal.hidden = false;
    this.running = true;
    const finish = () => {
      if (!this.running) return;
      this.stop();
      modal.hidden = true;
      this.onDone?.();
    };
    if (skipBtn) skipBtn.onclick = finish;
    const ctx = canvas.getContext('2d');
    const W = (canvas.width = 720);
    const H = (canvas.height = 420);
    const start = performance.now();
    const subEl = document.getElementById('cutscene-subtitle');
    const titleEl = document.getElementById('cutscene-title');
    const state = {};
    const frame = (now) => {
      if (!this.running) return;
      const t = (now - start) / 1000;
      if (t >= totalDuration) {
        finish();
        return;
      }
      ctx.clearRect(0, 0, W, H);
      paintFn(ctx, W, H, t, titleEl, subEl, state);
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, 34);
      ctx.fillRect(0, H - 34, W, 34);
      this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }
}
