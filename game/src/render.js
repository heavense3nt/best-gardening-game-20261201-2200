// All drawing: the sky and grass, the garden beds with crops at every growth stage,
// the gardener (watering can in hand), the HUD with the season calendar, the tool
// and seed panels, the inventory strip, particles, weather, and every overlay.

import { BOTTOM, CROPS, FIELD, FONT, GRID, PALETTE, PANEL, SEASON_DAYS, SEASONS, TOOLS } from './config.js';
import { cropById } from './world.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_HELP = 3;
export const SCREEN_SHOP = 4;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function growthStage(plot) {
  if (!plot.crop) return -1;
  const crop = cropById(plot.crop);
  const p = plot.growth / crop.grow;
  if (p >= 1) return 3;
  if (p >= 0.55) return 2;
  if (p >= 0.25) return 1;
  return 0;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;
    scale = Math.min(w / FIELD.width, h / FIELD.height);
    offsetX = (w - FIELD.width * scale) / 2;
    offsetY = (h - FIELD.height * scale) / 2;
  }
  resize();
  window.addEventListener('resize', resize);

  function drawSky(state) {
    const season = SEASONS[state.season];
    const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    grad.addColorStop(0, season.sky);
    grad.addColorStop(0.55, '#e8f6df');
    grad.addColorStop(1, '#cfe8b0');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Sun and drifting clouds.
    const sunX = 1180 - state.dayTime * 2;
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(sunX, 46, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 244, 180, 0.7)';
    ctx.beginPath();
    ctx.arc(sunX, 46, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 3; i += 1) {
      const cx = ((state.elapsed * 8 + i * 480) % 1500) - 120;
      const cy = 30 + i * 26;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 52, 18, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 34, cy + 6, 38, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawGrass(state) {
    ctx.fillStyle = SEASONS[state.season].grass;
    ctx.fillRect(0, 60, FIELD.width, FIELD.height - 60);
    // Swaying grass tufts and flowers around the garden.
    ctx.strokeStyle = 'rgba(46, 110, 30, 0.8)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 46; i += 1) {
      const gx = (i * 173) % 1260 + 10;
      const gy = 66 + ((i * 97) % 620);
      if (gx > GRID.x - 14 && gx < GRID.x + 800 && gy > GRID.y - 14 && gy < GRID.y + 460) continue;
      if (gx > PANEL.x - 14 && gy > PANEL.y - 14 && gy < PANEL.y + 460) continue;
      const sway = Math.sin(state.elapsed * 1.6 + i) * 4;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.quadraticCurveTo(gx + sway, gy - 8, gx + sway * 1.6, gy - 14);
      ctx.stroke();
    }
    ctx.font = `16px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 8; i += 1) {
      const fx = (i * 197) % 1240 + 20;
      const fy = 80 + ((i * 131) % 560);
      if (fx > GRID.x - 10 && fx < GRID.x + 800 && fy > GRID.y - 10 && fy < GRID.y + 460) continue;
      ctx.fillText(i % 2 === 0 ? '🌼' : '🌷', fx, fy + Math.sin(state.elapsed + i) * 2);
    }
  }

  function drawPlot(state, plot, col, row) {
    const x = GRID.x + col * (GRID.plot + GRID.gap);
    const y = GRID.y + row * (GRID.plot + GRID.gap);
    const cx = x + GRID.plot / 2;
    const cy = y + GRID.plot / 2;
    ctx.save();
    roundRect(ctx, x, y, GRID.plot, GRID.plot, 12);
    if (!plot.tilled) {
      ctx.fillStyle = '#6aa84f';
      ctx.fill();
      ctx.strokeStyle = '#4e7d38';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = '#4e7d38';
      for (let i = 0; i < 3; i += 1) {
        const tx = x + 24 + i * 26;
        ctx.beginPath();
        ctx.moveTo(tx, y + 78);
        ctx.lineTo(tx + 4, y + 62);
        ctx.moveTo(tx + 8, y + 78);
        ctx.lineTo(tx + 4, y + 62);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = plot.watered ? PALETTE.soilWet : PALETTE.soilTilled;
      ctx.fill();
      ctx.strokeStyle = PALETTE.plotBorder;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 2;
      for (let i = 1; i < 4; i += 1) {
        ctx.beginPath();
        ctx.moveTo(x + 8, y + i * 25);
        ctx.lineTo(x + GRID.plot - 8, y + i * 25);
        ctx.stroke();
      }
      if (plot.watered) {
        ctx.fillStyle = 'rgba(120,180,255,0.35)';
        ctx.beginPath();
        ctx.ellipse(cx - 12, cy + 30, 26, 7, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (plot.crop) {
      const crop = cropById(plot.crop);
      const stage = growthStage(plot);
      const sway = Math.sin(plot.wiggle * 1.8 + col + row) * 3;
      ctx.fillStyle = crop.leaf;
      if (stage === 0) {
        ctx.beginPath();
        ctx.ellipse(cx - 6, cy + 6, 5, 10, -0.3 + sway * 0.02, 0, Math.PI * 2);
        ctx.ellipse(cx + 6, cy + 6, 5, 10, 0.3 + sway * 0.02, 0, Math.PI * 2);
        ctx.fill();
      } else if (stage === 1) {
        for (let i = -1; i <= 1; i += 1) {
          ctx.beginPath();
          ctx.ellipse(cx + i * 14 + sway * 0.3, cy + 8, 10, 15, i * 0.25, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (stage === 2) {
        ctx.fillStyle = crop.leaf;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 2, 26, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f7e9c8';
        ctx.beginPath();
        ctx.arc(cx - 10, cy - 12, 5, 0, Math.PI * 2);
        ctx.arc(cx + 12, cy - 10, 5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = crop.leaf;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 10, 30, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '44px "Noto Color Emoji", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const bounce = Math.sin(state.elapsed * 3 + col * 2 + row) * 3;
        ctx.fillText(crop.emoji, cx + sway * 0.4, cy - 12 + bounce);
        ctx.fillStyle = '#fff';
        ctx.font = `bold 13px ${FONT}`;
        ctx.fillText('SIAP PANEN!', cx, y + 16);
      }
      // Growth dots under the plant.
      for (let i = 0; i < 4; i += 1) {
        ctx.fillStyle = i <= stage ? '#ffd94d' : 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.arc(x + 28 + i * 15, y + GRID.plot - 9, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      if (plot.fertilized) {
        ctx.fillStyle = '#fff';
        ctx.font = '15px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('✦', x + 6, y + 16);
      }
    }

    if (plot.weed) {
      ctx.strokeStyle = '#1e6b1e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 5; i += 1) {
        const wx = cx - 18 + i * 9;
        ctx.moveTo(wx, cy + 26);
        ctx.quadraticCurveTo(wx + 3, cy + 4, wx + 6, cy - 6);
      }
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('!', x + GRID.plot - 8, y + 20);
    }
    if (plot.pest) {
      ctx.fillStyle = '#5b3a8c';
      ctx.beginPath();
      ctx.arc(cx + 22, cy - 18, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(cx + 19, cy - 20, 2, 0, Math.PI * 2);
      ctx.arc(cx + 25, cy - 20, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('!', x + GRID.plot - 8, y + 20);
    }
    ctx.restore();
  }

  function drawGardener(state) {
    const g = state.gardener;
    const bob = g.walking > 0 ? Math.abs(Math.sin(g.walking)) * 4 : Math.sin(state.elapsed * 2) * 1.5;
    const x = g.x;
    const y = g.y - bob;
    ctx.save();
    ctx.translate(x, y);
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 34, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Legs and boots.
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(-11, 18, 9, 15);
    ctx.fillRect(2, 18, 9, 15);
    // Body: green apron overalls.
    ctx.fillStyle = '#3f8f2f';
    roundRect(ctx, -15, -6, 30, 26, 8);
    ctx.fill();
    ctx.fillStyle = '#f7e9c8';
    ctx.fillRect(-15, -6, 30, 8);
    // Arms.
    ctx.strokeStyle = '#f2c9a0';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-13, 2);
    ctx.lineTo(-22, 12);
    ctx.moveTo(13, 2);
    ctx.lineTo(24, 8);
    ctx.stroke();
    // Head.
    ctx.fillStyle = '#f2c9a0';
    ctx.beginPath();
    ctx.arc(0, -18, 13, 0, Math.PI * 2);
    ctx.fill();
    // Straw hat.
    ctx.fillStyle = '#e8c84a';
    ctx.beginPath();
    ctx.ellipse(0, -24, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -26, 11, Math.PI, 0);
    ctx.fill();
    // Eyes and smile.
    ctx.fillStyle = '#2a1c10';
    ctx.beginPath();
    ctx.arc(-5 * g.face, -19, 1.8, 0, Math.PI * 2);
    ctx.arc(5 * g.face, -19, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2a1c10';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -14, 4, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    // Watering can in hand when the water tool is active.
    if (state.tool === 'water') {
      ctx.fillStyle = '#3a86d8';
      roundRect(ctx, 16, 2, 22, 14, 4);
      ctx.fill();
      ctx.fillRect(36, 6, 12, 4);
      ctx.fillStyle = '#2f6db0';
      ctx.fillRect(14, -2, 6, 8);
      ctx.fillStyle = 'rgba(140,200,255,0.9)';
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.arc(50 + i * 4, 14 + i * 5 + Math.sin(state.elapsed * 6 + i) * 2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawHud(state, best, muted) {
    ctx.fillStyle = PALETTE.hud;
    ctx.fillRect(0, 0, FIELD.width, 56);
    ctx.fillStyle = PALETTE.hudBorder;
    ctx.fillRect(0, 56, FIELD.width, 3);
    text(ctx, '🌻 TAMAN CERIA', 16, 30, 24, PALETTE.text);
    // Coins.
    ctx.fillStyle = '#f2c230';
    ctx.beginPath();
    ctx.arc(238, 29, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, 'K', 238, 30, 14, '#7a5a00', 'center');
    text(ctx, String(state.coins), 258, 30, 22, PALETTE.text);
    text(ctx, `Skor ${state.score}`, 330, 30, 18, PALETTE.text);
    text(ctx, `Terbaik ${best}`, 450, 30, 15, PALETTE.muted, 'left', 'normal');
    // Season calendar: four season boxes with day dots.
    const calX = 590;
    text(ctx, `Hari ${state.day} • Tahun ${state.year}`, calX, 16, 14, PALETTE.muted);
    for (let s = 0; s < 4; s += 1) {
      const bx = calX + s * 86;
      const current = s === state.season;
      ctx.fillStyle = current ? '#ffe9a8' : '#fff';
      ctx.strokeStyle = current ? PALETTE.accent : '#c9b48a';
      ctx.lineWidth = current ? 3 : 1.5;
      roundRect(ctx, bx, 24, 80, 28, 7);
      ctx.fill();
      ctx.stroke();
      text(ctx, `${SEASONS[s].icon} ${SEASONS[s].short}`, bx + 40, 38, 13, PALETTE.text, 'center');
      // Day dots for the current season.
      if (current) {
        for (let d = 0; d < SEASON_DAYS; d += 1) {
          const done = d < (state.day - 1) % SEASON_DAYS;
          ctx.fillStyle = done ? PALETTE.accent : '#e0d3b3';
          ctx.beginPath();
          ctx.arc(bx + 10 + d * 10, 48, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    // Weather today and tomorrow.
    text(ctx, `${state.weather.icon} ${state.weather.name}`, 950, 22, 16, PALETTE.text);
    text(ctx, `Besok: ${state.weatherTomorrow.icon} ${state.weatherTomorrow.name}`, 950, 42, 13, PALETTE.muted, 'left', 'normal');
    // Day progress bar.
    const prog = state.dayTime / state.dayLength;
    ctx.fillStyle = '#e8dcc0';
    roundRect(ctx, 1090, 18, 90, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#f2a93b';
    roundRect(ctx, 1090, 18, 90 * prog, 10, 5);
    ctx.fill();
    text(ctx, 'Hari', 1135, 42, 12, PALETTE.muted, 'center', 'normal');
  }

  function drawPanel(state, hover) {
    ctx.fillStyle = PALETTE.panel;
    ctx.strokeStyle = PALETTE.panelBorder;
    ctx.lineWidth = 2;
    roundRect(ctx, PANEL.x, PANEL.y, PANEL.width, PANEL.height, 14);
    ctx.fill();
    ctx.stroke();
    text(ctx, '🧰 PERALATAN  (tombol 1-5)', PANEL.x + 16, PANEL.y + 22, 16, PALETTE.text);
    const toolW = (PANEL.width - 32 - 4 * 8) / 5;
    for (let i = 0; i < TOOLS.length; i += 1) {
      const tool = TOOLS[i];
      const tx = PANEL.x + 16 + i * (toolW + 8);
      const ty = PANEL.y + 38;
      const selected = state.tool === tool.id;
      ctx.fillStyle = selected ? '#ffe9a8' : '#fff';
      ctx.strokeStyle = selected ? PALETTE.accent : '#d8c49a';
      ctx.lineWidth = selected ? 3 : 1.5;
      roundRect(ctx, tx, ty, toolW, 64, 10);
      ctx.fill();
      ctx.stroke();
      ctx.font = '26px "Noto Color Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tool.emoji, tx + toolW / 2, ty + 22);
      text(ctx, tool.name, tx + toolW / 2, ty + 50, 12, PALETTE.text, 'center');
      text(ctx, tool.key, tx + toolW - 10, ty + 10, 11, PALETTE.muted, 'center', 'normal');
    }
    // Seed picker.
    text(ctx, '🌱 BENIH — klik untuk memilih', PANEL.x + 16, PANEL.y + 126, 16, PALETTE.text);
    const cardW = (PANEL.width - 32 - 3 * 8) / 4;
    const cardH = 62;
    for (let i = 0; i < CROPS.length; i += 1) {
      const crop = CROPS[i];
      const col = i % 4;
      const row = Math.floor(i / 4);
      const cx = PANEL.x + 16 + col * (cardW + 8);
      const cy = PANEL.y + 142 + row * (cardH + 8);
      const selected = state.selectedCrop === crop.id;
      const inSeason = crop.seasons.includes(state.season);
      const owned = state.seeds[crop.id] || 0;
      ctx.fillStyle = selected ? '#dff2c8' : '#fff';
      ctx.strokeStyle = selected ? PALETTE.green : '#d8c49a';
      ctx.lineWidth = selected ? 3 : 1.5;
      roundRect(ctx, cx, cy, cardW, cardH, 10);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = inSeason ? 1 : 0.45;
      ctx.font = '24px "Noto Color Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(crop.emoji, cx + cardW / 2, cy + 18);
      text(ctx, crop.name, cx + cardW / 2, cy + 40, 11, PALETTE.text, 'center');
      text(ctx, `x${owned} • ${crop.seed}🪙`, cx + cardW / 2, cy + 54, 10, PALETTE.muted, 'center', 'normal');
      ctx.globalAlpha = 1;
      if (!inSeason) text(ctx, '✕ musim', cx + cardW / 2, cy + 18, 11, PALETTE.red, 'center');
    }
    // Selected crop info.
    const crop = cropById(state.selectedCrop);
    text(ctx, `ℹ️ ${crop.name}: ${crop.desc}`, PANEL.x + 16, PANEL.y + 292, 13, PALETTE.muted, 'left', 'normal');
    text(ctx, `Tumbuh ${crop.grow} hari • jual ${crop.sell} koin • panen x${crop.yield}`, PANEL.x + 16, PANEL.y + 310, 13, PALETTE.muted, 'left', 'normal');
    // Daily quest.
    const quest = state.quest;
    ctx.fillStyle = quest.done ? '#e2f4d8' : '#fff3d0';
    ctx.strokeStyle = quest.done ? PALETTE.green : PALETTE.accent;
    ctx.lineWidth = 2;
    roundRect(ctx, PANEL.x + 16, PANEL.y + 326, PANEL.width - 32, 56, 10);
    ctx.fill();
    ctx.stroke();
    text(ctx, quest.done ? '✅ MISI SELESAI!' : '🎯 MISI HARIAN', PANEL.x + 28, PANEL.y + 344, 14, PALETTE.text);
    text(ctx, `${quest.text}  (${quest.progress}/${quest.target})`, PANEL.x + 28, PANEL.y + 364, 14, PALETTE.text, 'left', 'normal');
    const qprog = quest.progress / quest.target;
    ctx.fillStyle = '#e8dcc0';
    roundRect(ctx, PANEL.x + 28, PANEL.y + 372, PANEL.width - 56, 6, 3);
    ctx.fill();
    ctx.fillStyle = PALETTE.green;
    roundRect(ctx, PANEL.x + 28, PANEL.y + 372, (PANEL.width - 56) * qprog, 6, 3);
    ctx.fill();
    text(ctx, `Hadiah: ${quest.reward} koin`, PANEL.x + PANEL.width - 28, PANEL.y + 344, 13, PALETTE.accent, 'right');
    // Fertilizer stock.
    text(ctx, `💩 Pupuk: ${state.fertilizer}  •  Panen total: ${state.totalHarvested}  •  Misi selesai: ${state.questsDone}`, PANEL.x + 16, PANEL.y + 402, 13, PALETTE.muted, 'left', 'normal');
    text(ctx, 'Klik bed untuk memakai alat • B toko • H bantuan • N hari berikut', PANEL.x + 16, PANEL.y + 422, 12, PALETTE.muted, 'left', 'normal');
    void hover;
  }

  function drawBottom(state) {
    ctx.fillStyle = PALETTE.panel;
    ctx.strokeStyle = PALETTE.panelBorder;
    ctx.lineWidth = 2;
    roundRect(ctx, BOTTOM.x, BOTTOM.y, BOTTOM.width, BOTTOM.height, 14);
    ctx.fill();
    ctx.stroke();
    text(ctx, '🎒 INVENTARIS BENIH', BOTTOM.x + 16, BOTTOM.y + 22, 15, PALETTE.text);
    const chipW = 142;
    for (let i = 0; i < CROPS.length; i += 1) {
      const crop = CROPS[i];
      const cx = BOTTOM.x + 16 + i * (chipW + 6);
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#d8c49a';
      roundRect(ctx, cx, BOTTOM.y + 36, chipW, 46, 9);
      ctx.fill();
      ctx.stroke();
      ctx.font = '22px "Noto Color Emoji", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(crop.emoji, cx + 8, BOTTOM.y + 59);
      text(ctx, crop.name, cx + 36, BOTTOM.y + 52, 12, PALETTE.text);
      text(ctx, `benih x${state.seeds[crop.id] || 0}`, cx + 36, BOTTOM.y + 70, 11, PALETTE.muted, 'left', 'normal');
    }
    text(ctx, '🧺 HASIL PANEN (jual di Toko)', BOTTOM.x + 16, BOTTOM.y + 102, 15, PALETTE.text);
    let totalValue = 0;
    for (let i = 0; i < CROPS.length; i += 1) {
      const crop = CROPS[i];
      const amount = state.harvest[crop.id] || 0;
      totalValue += amount * crop.sell;
      const cx = BOTTOM.x + 16 + i * (chipW + 6);
      ctx.fillStyle = amount > 0 ? '#fff8dd' : '#f4efe2';
      ctx.strokeStyle = '#d8c49a';
      roundRect(ctx, cx, BOTTOM.y + 116, chipW, 40, 9);
      ctx.fill();
      ctx.stroke();
      ctx.font = '20px "Noto Color Emoji", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(crop.emoji, cx + 8, BOTTOM.y + 136);
      text(ctx, `x${amount}`, cx + 36, BOTTOM.y + 130, 13, PALETTE.text);
      text(ctx, `= ${amount * crop.sell} koin`, cx + 36, BOTTOM.y + 148, 11, PALETTE.muted, 'left', 'normal');
    }
    text(ctx, `Total nilai panen: ${totalValue} koin`, BOTTOM.x + BOTTOM.width - 16, BOTTOM.y + 102, 14, PALETTE.accent, 'right');
    // Message toast.
    if (state.messageTime > 0 && state.message) {
      ctx.fillStyle = 'rgba(58,44,20,0.92)';
      const mw = Math.min(760, ctx.measureText(state.message).width + 40);
      roundRect(ctx, FIELD.width / 2 - mw / 2, BOTTOM.y - 40, mw, 30, 15);
      ctx.fill();
      text(ctx, state.message, FIELD.width / 2, BOTTOM.y - 25, 15, '#fff', 'center', 'normal');
    }
  }

  function drawWeatherFx(state) {
    if (state.weather.id === 'rain' || state.weather.id === 'storm') {
      ctx.strokeStyle = state.weather.id === 'storm' ? 'rgba(120,140,200,0.7)' : 'rgba(140,180,230,0.55)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 40; i += 1) {
        const rx = ((i * 173 + state.elapsed * 320) % 1320) - 20;
        const ry = ((i * 271 + state.elapsed * 520) % 760) - 20;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 6, ry + 16);
        ctx.stroke();
      }
    }
    if (state.season === 3) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = 0; i < 30; i += 1) {
        const sx = ((i * 211 + state.elapsed * 24) % 1300) - 10;
        const sy = ((i * 157 + state.elapsed * 40) % 740) - 10;
        ctx.beginPath();
        ctx.arc(sx, sy, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Water droplets from recent watering.
    ctx.fillStyle = 'rgba(120,190,255,0.9)';
    for (const drop of state.rainDrops) {
      ctx.beginPath();
      ctx.arc(drop.x, drop.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // Butterflies and birds.
    for (const fly of state.butterflies) {
      const flap = Math.sin(fly.t * 12) * 4;
      ctx.fillStyle = fly.hue;
      ctx.beginPath();
      ctx.ellipse(fly.x - 5, fly.y + flap * 0.3, 6, 4, -0.5, 0, Math.PI * 2);
      ctx.ellipse(fly.x + 5, fly.y - flap * 0.3, 6, 4, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#3a2c14';
    ctx.lineWidth = 2;
    for (const bird of state.birds) {
      const flap = Math.sin(state.elapsed * 8 + bird.x) * 4;
      ctx.beginPath();
      ctx.moveTo(bird.x - 10, bird.y + flap);
      ctx.quadraticCurveTo(bird.x, bird.y - 4, bird.x + 10, bird.y + flap);
      ctx.stroke();
    }
  }

  function drawHover(state, hover) {
    if (!hover || hover.x < 0) return;
    const col = Math.floor((hover.x - GRID.x) / (GRID.plot + GRID.gap));
    const row = Math.floor((hover.y - GRID.y) / (GRID.plot + GRID.gap));
    if (col < 0 || col >= GRID.cols || row < 0 || row >= GRID.rows) return;
    const lx = GRID.x + col * (GRID.plot + GRID.gap);
    const ly = GRID.y + row * (GRID.plot + GRID.gap);
    const inX = hover.x - lx < GRID.plot;
    const inY = hover.y - ly < GRID.plot;
    if (!inX || !inY) return;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    roundRect(ctx, lx - 2, ly - 2, GRID.plot + 4, GRID.plot + 4, 12);
    ctx.stroke();
    const plot = state.plots[row * GRID.cols + col];
    let tip = plot.tilled ? 'Tanah siap' : 'Rumput — gali dengan Cangkul';
    if (plot.crop) {
      const crop = cropById(plot.crop);
      tip = plot.growth >= crop.grow
        ? `${crop.name} SIAP PANEN!`
        : `${crop.name}: ${Math.floor((plot.growth / crop.grow) * 100)}% tumbuh${plot.watered ? ' • sudah disiram' : ' • butuh air'}`;
    }
    if (plot.weed) tip += ' • ada gulma!';
    if (plot.pest) tip += ' • ada hama!';
    ctx.fillStyle = 'rgba(58,44,20,0.9)';
    const tw = ctx.measureText(tip).width + 24;
    roundRect(ctx, Math.min(hover.x + 12, FIELD.width - tw - 8), hover.y - 16, tw, 26, 8);
    ctx.fill();
    text(ctx, tip, Math.min(hover.x + 24, FIELD.width - tw + 4), hover.y - 3, 13, '#fff', 'left', 'normal');
  }

  function dimOverlay() {
    ctx.fillStyle = 'rgba(30,40,20,0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function drawTitle(state, best) {
    dimOverlay();
    ctx.fillStyle = PALETTE.panel;
    ctx.strokeStyle = PALETTE.hudBorder;
    ctx.lineWidth = 3;
    roundRect(ctx, 290, 130, 700, 440, 20);
    ctx.fill();
    ctx.stroke();
    text(ctx, '🌻 TAMAN CERIA 🌻', 640, 190, 46, PALETTE.text, 'center');
    text(ctx, 'Kebun 2D: gali, tanam, siram, panen — lewati 4 musim!', 640, 238, 19, PALETTE.muted, 'center', 'normal');
    text(ctx, '🪙 Mulai dengan 60 koin • 8 tanaman • misi harian • cuaca & musim', 640, 276, 16, PALETTE.text, 'center', 'normal');
    text(ctx, 'Cara main:', 640, 322, 18, PALETTE.text, 'center');
    const lines = [
      '1  Cangkul — gali tanah kosong        2  Benih — tanam di tanah yang sudah digali',
      '3  Siram — tanah basah bikin tanaman tumbuh        4  Pupuk — tumbuh lebih cepat',
      '5  Panen — petik kalau sudah matang        B  Toko — beli benih & jual panen',
      'N  Hari berikut  •  H  Bantuan  •  M  Suara  •  Esc  Jeda',
    ];
    lines.forEach((line, i) => text(ctx, line, 640, 352 + i * 28, 15, PALETTE.text, 'center', 'normal'));
    ctx.fillStyle = PALETTE.button;
    ctx.strokeStyle = PALETTE.accent;
    ctx.lineWidth = 2;
    roundRect(ctx, 490, 480, 300, 56, 14);
    ctx.fill();
    ctx.stroke();
    text(ctx, '▶  MULAI BERKEBUN', 640, 509, 22, PALETTE.text, 'center');
    text(ctx, `Skor terbaik: ${best}`, 640, 552, 15, PALETTE.muted, 'center', 'normal');
    void state;
  }

  function drawPaused() {
    dimOverlay();
    text(ctx, '⏸️  JEDA', 640, 340, 52, '#fff', 'center');
    text(ctx, 'Tekan Esc / P atau klik untuk lanjut', 640, 396, 18, '#fff', 'center', 'normal');
  }

  function drawHelp() {
    dimOverlay();
    ctx.fillStyle = PALETTE.panel;
    ctx.strokeStyle = PALETTE.panelBorder;
    ctx.lineWidth = 3;
    roundRect(ctx, 340, 90, 600, 540, 20);
    ctx.fill();
    ctx.stroke();
    text(ctx, '❓ BANTUAN', 640, 130, 32, PALETTE.text, 'center');
    const lines = [
      ['Mouse', 'Klik bed untuk memakai alat yang aktif. Klik panel untuk ganti alat/benih.'],
      ['1 – 5', 'Ganti alat: Cangkul, Benih, Siram, Pupuk, Panen.'],
      ['WASD / Panah', 'Gerakkan tukang kebun (visual).'],
      ['B', 'Buka/tutup Toko: beli benih & pupuk, jual panen.'],
      ['N', 'Lewati ke hari berikut (tanaman tumbuh semalam).'],
      ['H', 'Buka/tutup bantuan ini.    M: suara.    Esc: jeda.'],
      ['', ''],
      ['Tumbuh', 'Tanaman hanya tumbuh di hari saat tanahnya basah.'],
      ['Musim', 'Tiap musim 7 hari. Ada tanaman yang hanya tumbuh di musim tertentu.'],
      ['Cuaca', 'Hujan menyiram semua bed otomatis. Badai bisa merusak tanaman.'],
      ['Gulma & hama', 'Cabut gulma dan usir hama dengan Cangkul sebelum menyebar.'],
      ['Pupuk', 'Pupuk mempercepat tumbuh +40% di hari itu.'],
      ['Misi', 'Selesaikan misi harian untuk bonus koin dan skor.'],
      ['Skor', 'Panen dan misi menambah skor. Skor terbaik tersimpan.'],
    ];
    lines.forEach((pair, i) => {
      text(ctx, pair[0], 380, 168 + i * 30, 15, PALETTE.accent);
      text(ctx, pair[1], 520, 168 + i * 30, 14, PALETTE.text, 'left', 'normal');
    });
    text(ctx, 'Klik di mana saja untuk menutup', 640, 606, 14, PALETTE.muted, 'center', 'normal');
  }

  function drawShop(state) {
    dimOverlay();
    ctx.fillStyle = PALETTE.panel;
    ctx.strokeStyle = PALETTE.panelBorder;
    ctx.lineWidth = 3;
    roundRect(ctx, 180, 70, 920, 580, 20);
    ctx.fill();
    ctx.stroke();
    text(ctx, '🛒 TOKO KEBUN', 640, 108, 32, PALETTE.text, 'center');
    text(ctx, `Koin kamu: ${state.coins} 🪙`, 640, 140, 18, PALETTE.accent, 'center');
    text(ctx, 'BELI BENIH', 210, 172, 16, PALETTE.text);
    const cardW = 200;
    const cardH = 74;
    for (let i = 0; i < CROPS.length; i += 1) {
      const crop = CROPS[i];
      const col = i % 4;
      const row = Math.floor(i / 4);
      const cx = 210 + col * (cardW + 12);
      const cy = 188 + row * (cardH + 10);
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#d8c49a';
      ctx.lineWidth = 1.5;
      roundRect(ctx, cx, cy, cardW, cardH, 10);
      ctx.fill();
      ctx.stroke();
      ctx.font = '28px "Noto Color Emoji", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(crop.emoji, cx + 10, cy + 26);
      text(ctx, crop.name, cx + 48, cy + 20, 15, PALETTE.text);
      text(ctx, `punya x${state.seeds[crop.id] || 0} • jual ${crop.sell}`, cx + 48, cy + 40, 12, PALETTE.muted, 'left', 'normal');
      ctx.fillStyle = state.coins >= crop.seed ? PALETTE.button : '#e0d8c4';
      roundRect(ctx, cx + 48, cy + 50, 110, 20, 8);
      ctx.fill();
      text(ctx, `Beli ${crop.seed} 🪙`, cx + 103, cy + 60, 12, PALETTE.text, 'center');
    }
    // Fertilizer.
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#d8c49a';
    roundRect(ctx, 210, 356, 420, 60, 10);
    ctx.fill();
    ctx.stroke();
    text(ctx, '💩 Pupuk — percepat tumbuh +40%', 226, 378, 15, PALETTE.text);
    text(ctx, `punya x${state.fertilizer}`, 226, 398, 12, PALETTE.muted, 'left', 'normal');
    ctx.fillStyle = state.coins >= 8 ? PALETTE.button : '#e0d8c4';
    roundRect(ctx, 500, 372, 110, 28, 8);
    ctx.fill();
    text(ctx, 'Beli 8 🪙', 555, 386, 13, PALETTE.text, 'center');
    // Sell harvest.
    text(ctx, 'JUAL PANEN', 210, 444, 16, PALETTE.text);
    let totalValue = 0;
    for (let i = 0; i < CROPS.length; i += 1) {
      const crop = CROPS[i];
      const amount = state.harvest[crop.id] || 0;
      totalValue += amount * crop.sell;
      const cx = 210 + i * 94;
      ctx.fillStyle = amount > 0 ? '#fff8dd' : '#f4efe2';
      ctx.strokeStyle = '#d8c49a';
      roundRect(ctx, cx, 460, 88, 64, 10);
      ctx.fill();
      ctx.stroke();
      ctx.font = '24px "Noto Color Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(crop.emoji, cx + 44, 478);
      text(ctx, crop.name, cx + 44, 500, 10, PALETTE.text, 'center');
      text(ctx, `x${amount} • ${amount * crop.sell} koin`, cx + 44, 516, 10, PALETTE.muted, 'center', 'normal');
    }
    ctx.fillStyle = totalValue > 0 ? PALETTE.button : '#e0d8c4';
    roundRect(ctx, 972, 460, 112, 64, 10);
    ctx.fill();
    text(ctx, `JUAL SEMUA`, 1028, 484, 15, PALETTE.text, 'center');
    text(ctx, `+${totalValue} koin`, 1028, 506, 13, PALETTE.text, 'center');
    text(ctx, 'Klik di luar panel atau tekan B untuk menutup', 640, 566, 13, PALETTE.muted, 'center', 'normal');
    ctx.fillStyle = PALETTE.button;
    ctx.strokeStyle = PALETTE.accent;
    roundRect(ctx, 990, 590, 90, 36, 10);
    ctx.fill();
    ctx.stroke();
    text(ctx, 'Tutup ✕', 1035, 608, 15, PALETTE.text, 'center');
  }

  function draw(state, screen, best, hover) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#20241c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
    drawSky(state);
    drawGrass(state);
    for (let row = 0; row < GRID.rows; row += 1) {
      for (let col = 0; col < GRID.cols; col += 1) {
        drawPlot(state, state.plots[row * GRID.cols + col], col, row);
      }
    }
    drawGardener(state);
    drawWeatherFx(state);
    drawPanel(state, hover);
    drawBottom(state);
    drawHud(state, best);
    if (screen === SCREEN_PLAY) drawHover(state, hover);
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    else if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_HELP) drawHelp();
    else if (screen === SCREEN_SHOP) drawShop(state);
  }

  return { draw, resize };
}

// Click zones, in logical coordinates, so the main loop can map a click to an action.
export function clickZones(state, screen) {
  const zones = [];
  if (screen === SCREEN_TITLE) {
    zones.push({ x: 490, y: 480, w: 300, h: 56, action: 'start' });
    zones.push({ x: 0, y: 0, w: FIELD.width, h: FIELD.height, action: 'start' });
    return zones;
  }
  if (screen === SCREEN_HELP) {
    zones.push({ x: 0, y: 0, w: FIELD.width, h: FIELD.height, action: 'close-help' });
    return zones;
  }
  if (screen === SCREEN_SHOP) {
    const cardW = 200;
    const cardH = 74;
    for (let i = 0; i < CROPS.length; i += 1) {
      const col = i % 4;
      const row = Math.floor(i / 4);
      zones.push({ x: 210 + col * (cardW + 12) + 48, y: 188 + row * (cardH + 10) + 50, w: 110, h: 20, action: 'buy-seed', data: CROPS[i].id });
    }
    zones.push({ x: 500, y: 372, w: 110, h: 28, action: 'buy-fertilizer' });
    zones.push({ x: 972, y: 460, w: 112, h: 64, action: 'sell-all' });
    zones.push({ x: 990, y: 590, w: 90, h: 36, action: 'close-shop' });
    return zones;
  }
  if (screen === SCREEN_PAUSED) {
    zones.push({ x: 0, y: 0, w: FIELD.width, h: FIELD.height, action: 'resume' });
    return zones;
  }
  // Play screen: tools, seed cards, garden plots, HUD buttons.
  const toolW = (PANEL.width - 32 - 4 * 8) / 5;
  for (let i = 0; i < TOOLS.length; i += 1) {
    zones.push({ x: PANEL.x + 16 + i * (toolW + 8), y: PANEL.y + 38, w: toolW, h: 64, action: 'tool', data: TOOLS[i].id });
  }
  const cardW = (PANEL.width - 32 - 3 * 8) / 4;
  for (let i = 0; i < CROPS.length; i += 1) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    zones.push({ x: PANEL.x + 16 + col * (cardW + 8), y: PANEL.y + 142 + row * 70, w: cardW, h: 62, action: 'crop', data: CROPS[i].id });
  }
  for (let row = 0; row < GRID.rows; row += 1) {
    for (let col = 0; col < GRID.cols; col += 1) {
      zones.push({
        x: GRID.x + col * (GRID.plot + GRID.gap), y: GRID.y + row * (GRID.plot + GRID.gap),
        w: GRID.plot, h: GRID.plot, action: 'plot', data: { col, row },
      });
    }
  }
  // Next-day strip: the day progress area in the HUD.
  zones.push({ x: 1090, y: 8, w: 90, h: 40, action: 'next-day' });
  return zones;
}
