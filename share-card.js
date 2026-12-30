/*!
 * share-card.js — Insaengspo 9:16 story card renderer (Canvas 1080 × 1920)
 * Pure canvas, no libraries. Text and fonts are drawn locally on the device.
 */
(function (global) {
  'use strict';

  var W = 1080, H = 1920;
  var COL = {
    navy: '#0B1020', navyDeep: '#060913', navyTop: '#121A38',
    gold: '#D8B46A', goldBright: '#EBD3A0', goldDeep: '#BE9247',
    cream: '#F7F3EA', creamDim: 'rgba(247,243,234,0.78)', muted: 'rgba(247,243,234,0.55)'
  };
  var FONT_DISPLAY = '"Cormorant Garamond", "Noto Serif CJK KR", "Noto Serif KR", Georgia, serif';
  var FONT_BODY = '"Inter", "Noto Sans CJK KR", "Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  var FONT_HANJA = '"Noto Serif CJK KR", "Noto Serif KR", "AppleMyungjo", "Batang", serif';

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function roundRect(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function hexA(hex, alpha) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + alpha + ')';
  }

  // Letter-spaced centered / left / right text
  function spacedText(ctx, text, x, y, spacing, align) {
    var chars = Array.from(String(text));
    var total = 0;
    var widths = [];
    for (var i = 0; i < chars.length; i++) {
      var w = ctx.measureText(chars[i]).width;
      widths.push(w);
      total += w + (i < chars.length - 1 ? spacing : 0);
    }
    var startX = align === 'center' ? x - total / 2 : (align === 'right' ? x - total : x);
    var prevAlign = ctx.textAlign;
    ctx.textAlign = 'left';
    var cx = startX;
    for (var j = 0; j < chars.length; j++) {
      ctx.fillText(chars[j], cx, y);
      cx += widths[j] + spacing;
    }
    ctx.textAlign = prevAlign;
    return total;
  }

  // Word wrap for English / character wrap for Korean
  function wrapLines(ctx, text, maxWidth, isKo) {
    var lines = [];
    if (isKo) {
      var cur = '';
      for (var i = 0; i < text.length; i++) {
        var ch = text[i];
        if (ch === '\n') { lines.push(cur); cur = ''; continue; }
        if (ctx.measureText(cur + ch).width > maxWidth && cur.length) {
          // keep closing punctuation with previous line
          if ('.,!?）)」』'.indexOf(ch) >= 0) { cur += ch; continue; }
          lines.push(cur); cur = ch;
        } else { cur += ch; }
      }
      if (cur) lines.push(cur);
      return lines;
    }
    var words = String(text).split(/\s+/);
    var line = '';
    for (var k = 0; k < words.length; k++) {
      var test = line ? line + ' ' + words[k] : words[k];
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line); line = words[k];
      } else { line = test; }
    }
    if (line) lines.push(line);
    return lines;
  }

  // Shrink font size until text fits maxWidth (single line)
  function fitSingleLine(ctx, text, maxWidth, maxSize, minSize, weight, family) {
    var size = maxSize;
    ctx.font = weight + ' ' + size + 'px ' + family;
    var w = ctx.measureText(text).width;
    while (w > maxWidth && size > minSize) {
      size -= 1;
      ctx.font = weight + ' ' + size + 'px ' + family;
      w = ctx.measureText(text).width;
    }
    return size;
  }

  function ornament(ctx, cx, cy, half, color) {
    ctx.save();
    var g = ctx.createLinearGradient(cx - half, 0, cx + half, 0);
    g.addColorStop(0, 'rgba(216,180,106,0)');
    g.addColorStop(0.5, color || 'rgba(216,180,106,0.75)');
    g.addColorStop(1, 'rgba(216,180,106,0)');
    ctx.strokeStyle = g; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(cx - half, cy); ctx.lineTo(cx - 26, cy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 26, cy); ctx.lineTo(cx + half, cy); ctx.stroke();
    // 4-point star diamond
    ctx.fillStyle = COL.gold;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 11); ctx.lineTo(cx + 5, cy - 3); ctx.lineTo(cx + 13, cy);
    ctx.lineTo(cx + 5, cy + 3); ctx.lineTo(cx, cy + 11); ctx.lineTo(cx - 5, cy + 3);
    ctx.lineTo(cx - 13, cy); ctx.lineTo(cx - 5, cy - 3); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  async function ensureFonts(lang) {
    if (!document.fonts || !document.fonts.load) return;
    var list = [
      '600 150px "Cormorant Garamond"',
      'italic 500 92px "Cormorant Garamond"',
      '600 46px "Inter"',
      '500 26px "Inter"',
      '600 26px "Inter"',
      '400 22px "Inter"'
    ];
    try { await Promise.all(list.map(function (f) { return document.fonts.load(f, lang === 'ko' ? '사주' : 'AaBb'); })); } catch (e) { /* ignore */ }
    try { await document.fonts.ready; } catch (e) { /* ignore */ }
  }

  function draw(model) {
    return async function (canvas) {
      canvas.width = W; canvas.height = H;
      var ctx = canvas.getContext('2d');
      await ensureFonts(model.lang);

      // 1 ── Background
      var bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, COL.navyTop);
      bg.addColorStop(0.42, COL.navy);
      bg.addColorStop(1, COL.navyDeep);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      var glow = ctx.createRadialGradient(540, 470, 0, 540, 470, 720);
      glow.addColorStop(0, 'rgba(216,180,106,0.24)');
      glow.addColorStop(0.45, 'rgba(216,180,106,0.08)');
      glow.addColorStop(1, 'rgba(216,180,106,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      var fireGlow = ctx.createRadialGradient(1040, 1450, 0, 1040, 1450, 520);
      fireGlow.addColorStop(0, 'rgba(240,138,106,0.16)');
      fireGlow.addColorStop(1, 'rgba(240,138,106,0)');
      ctx.fillStyle = fireGlow;
      ctx.fillRect(0, 0, W, H);

      // 2 ── Stars
      var rnd = mulberry32(20270101);
      for (var s = 0; s < 110; s++) {
        var sx = rnd() * W, sy = rnd() * H;
        var sr = 1.2 + rnd() * 3.2;
        var sa = 0.18 + rnd() * 0.65;
        ctx.fillStyle = rnd() > 0.72 ? 'rgba(216,180,106,' + sa + ')' : 'rgba(247,243,234,' + sa + ')';
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
      }
      // a few 4-point sparkles
      for (var sp = 0; sp < 7; sp++) {
        var px = 90 + rnd() * 900, py = 90 + rnd() * 1740, pr = 8 + rnd() * 9;
        ctx.fillStyle = 'rgba(216,180,106,' + (0.35 + rnd() * 0.4) + ')';
        ctx.beginPath();
        ctx.moveTo(px, py - pr); ctx.quadraticCurveTo(px, py, px + pr, py);
        ctx.quadraticCurveTo(px, py, px, py + pr); ctx.quadraticCurveTo(px, py, px - pr, py);
        ctx.quadraticCurveTo(px, py, px, py - pr); ctx.fill();
      }

      // 3 ── Gold frame
      roundRect(ctx, 40, 40, W - 80, H - 80, 46);
      ctx.strokeStyle = 'rgba(216,180,106,0.5)'; ctx.lineWidth = 3; ctx.stroke();
      roundRect(ctx, 58, 58, W - 116, H - 116, 34);
      ctx.strokeStyle = 'rgba(216,180,106,0.18)'; ctx.lineWidth = 1.5; ctx.stroke();

      // 4 ── Header wordmark
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = COL.gold;
      ctx.font = '600 46px ' + FONT_BODY;
      spacedText(ctx, model.wordmark || 'INSAENGSPO', 540, 168, 14, 'center');
      ctx.fillStyle = 'rgba(247,243,234,0.62)';
      ctx.font = '500 23px ' + FONT_BODY;
      spacedText(ctx, model.tag || 'KOREAN SAJU · 사주', 540, 214, 8, 'center');

      ornament(ctx, 540, 272, 260);

      // 5 ── Day Master title block
      ctx.fillStyle = COL.gold;
      ctx.font = '600 26px ' + FONT_BODY;
      spacedText(ctx, model.eyebrow || 'MY DAY MASTER', 540, 352, 10, 'center');

      var isKo = model.lang === 'ko';
      // Title
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = COL.cream;
      var titleSize = isKo ? 128 : 148;
      if (model.title && Array.from(model.title).length > 10) titleSize = isKo ? 104 : 120;
      ctx.font = '600 ' + titleSize + 'px ' + FONT_DISPLAY;
      ctx.shadowColor = 'rgba(216,180,106,0.35)';
      ctx.shadowBlur = 36;
      ctx.fillText(model.title || '', 540, 508);
      ctx.restore();

      // Nickname
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = COL.goldBright;
      ctx.font = isKo ? ('600 72px ' + FONT_BODY) : ('italic 500 94px ' + FONT_DISPLAY);
      ctx.fillText(model.nick || '', 540, 618);
      ctx.restore();

      ornament(ctx, 540, 676, 220);

      // 6 ── Four pillars
      var pY = 716, pW = 204, pH = 270, gap = 13;
      var startX = (W - (pW * 4 + gap * 3)) / 2;
      for (var i = 0; i < 4; i++) {
        var p = (model.pillars || [])[i] || {};
        var bx = startX + i * (pW + gap);
        var cx = bx + pW / 2;
        ctx.save();
        if (p.isDay) {
          ctx.shadowColor = 'rgba(216,180,106,0.55)';
          ctx.shadowBlur = 34;
        }
        roundRect(ctx, bx, pY, pW, pH, 26);
        if (p.isDay) {
          var pg = ctx.createLinearGradient(0, pY, 0, pY + pH);
          pg.addColorStop(0, 'rgba(216,180,106,0.24)');
          pg.addColorStop(1, 'rgba(216,180,106,0.05)');
          ctx.fillStyle = pg;
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.05)';
        }
        ctx.fill();
        ctx.restore();

        if (p.unknown) ctx.setLineDash([10, 8]);
        roundRect(ctx, bx, pY, pW, pH, 26);
        ctx.strokeStyle = p.isDay ? 'rgba(216,180,106,0.95)' : 'rgba(216,180,106,0.28)';
        ctx.lineWidth = p.isDay ? 2.5 : 1.5;
        ctx.stroke();
        ctx.setLineDash([]);

        // label
        ctx.fillStyle = 'rgba(216,180,106,0.85)';
        ctx.font = '600 20px ' + FONT_BODY;
        spacedText(ctx, p.label || '', cx, pY + 46, 4, 'center');

        // glyph
        ctx.textAlign = 'center';
        if (p.unknown) {
          ctx.fillStyle = 'rgba(247,243,234,0.32)';
          ctx.font = '500 76px ' + FONT_BODY;
          ctx.fillText('—', cx, pY + 148);
        } else if (model.showHanja && p.hanja) {
          ctx.save();
          ctx.fillStyle = COL.cream;
          ctx.shadowColor = hexA(p.color || '#D8B46A', 0.85);
          ctx.shadowBlur = 22;
          ctx.font = '400 ' + (isKo ? 104 : 96) + 'px ' + FONT_HANJA;
          ctx.fillText(p.hanja, cx, pY + 150);
          ctx.restore();
        } else {
          ctx.save();
          ctx.fillStyle = p.color || COL.gold;
          ctx.shadowColor = hexA(p.color || '#D8B46A', 0.5);
          ctx.shadowBlur = 18;
          if (isKo) ctx.font = '600 46px ' + FONT_BODY;
          else ctx.font = '600 62px ' + FONT_DISPLAY;
          ctx.fillText(p.glyph || '', cx, pY + 148);
          ctx.restore();
        }
        ctx.textAlign = 'center';

        // element sub-label
        ctx.fillStyle = COL.creamDim;
        ctx.font = (isKo ? '500 22px ' : '500 23px ') + FONT_BODY;
        ctx.fillText(p.sub || '', cx, pY + 194);

        // branch line (single line, auto-fit)
        ctx.fillStyle = COL.muted;
        fitSingleLine(ctx, p.branch || '', pW - 22, isKo ? 21 : 22, 14, '400', FONT_BODY);
        ctx.fillText(p.branch || '', cx, pY + 228);

        // element dot
        if (!p.unknown) {
          ctx.fillStyle = p.color || COL.gold;
          ctx.shadowColor = p.color || COL.gold; ctx.shadowBlur = 12;
          ctx.beginPath(); ctx.arc(cx, pY + pH - 22, 5, 0, Math.PI * 2); ctx.fill();
          ctx.shadowBlur = 0;
        }

        // YOU chip on day pillar
        if (p.isDay) {
          var chipW = 86, chipH = 32;
          var cg = ctx.createLinearGradient(cx - chipW / 2, 0, cx + chipW / 2, 0);
          cg.addColorStop(0, '#EBD3A0'); cg.addColorStop(1, '#C69A4D');
          roundRect(ctx, cx - chipW / 2, pY - 16, chipW, chipH, 16);
          ctx.fillStyle = cg; ctx.fill();
          ctx.fillStyle = '#171126';
          ctx.font = '700 18px ' + FONT_BODY;
          spacedText(ctx, model.youLabel || 'YOU', cx, pY + 6, 2.5, 'center');
        }
      }

      // 7 ── Five element bars
      var ey = 1046;
      ctx.textAlign = 'left';
      ctx.fillStyle = COL.gold;
      ctx.font = '600 22px ' + FONT_BODY;
      spacedText(ctx, model.elementsLabel || 'FIVE ELEMENTS', 122, ey, 6, 'left');

      var rows = model.elements || [];
      var rowY = ey + 40;
      for (var e = 0; e < rows.length; e++) {
        var r = rows[e];
        var cy = rowY + e * 47;
        ctx.fillStyle = COL.creamDim;
        ctx.font = (isKo ? '600 25px ' : '600 25px ') + FONT_BODY;
        ctx.textAlign = 'left';
        ctx.fillText(r.name, 122, cy + 8);

        var trackX = 268, trackW = 648, trackH = 18;
        roundRect(ctx, trackX, cy - 8, trackW, trackH, 9);
        ctx.fillStyle = 'rgba(255,255,255,0.075)';
        ctx.fill();

        var fw = Math.max(16, Math.round(trackW * Math.max(0, Math.min(1, r.ratio))));
        var fg = ctx.createLinearGradient(trackX, 0, trackX + fw, 0);
        fg.addColorStop(0, hexA(r.color, 0.45));
        fg.addColorStop(1, r.color);
        roundRect(ctx, trackX, cy - 8, fw, trackH, 9);
        ctx.fillStyle = fg;
        ctx.shadowColor = hexA(r.color, 0.55); ctx.shadowBlur = 14;
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.fillStyle = COL.muted;
        ctx.font = '500 22px ' + FONT_BODY;
        ctx.textAlign = 'right';
        ctx.fillText(String(r.value), 966, cy + 8);
        ctx.textAlign = 'left';
      }

      // 8 ── 2027 keyword card
      var kx = 112, ky = 1352, kw = 856, kh = 214;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 30;
      roundRect(ctx, kx, ky, kw, kh, 28);
      var kg = ctx.createLinearGradient(kx, ky, kx + kw, ky + kh);
      kg.addColorStop(0, 'rgba(240,138,106,0.18)');
      kg.addColorStop(0.55, 'rgba(216,180,106,0.10)');
      kg.addColorStop(1, 'rgba(255,255,255,0.03)');
      ctx.fillStyle = kg; ctx.fill();
      ctx.restore();
      roundRect(ctx, kx, ky, kw, kh, 28);
      ctx.strokeStyle = 'rgba(216,180,106,0.42)'; ctx.lineWidth = 1.5; ctx.stroke();

      ctx.fillStyle = COL.gold;
      ctx.font = '600 22px ' + FONT_BODY;
      spacedText(ctx, model.y2027Label || '2027 · RED FIRE GOAT', kx + 40, ky + 54, 5, 'left');

      ctx.fillStyle = COL.cream;
      ctx.font = isKo ? ('600 46px ' + FONT_BODY) : ('600 62px ' + FONT_DISPLAY);
      var kLines = wrapLines(ctx, model.y2027Keyword || '', kw - 80, isKo);
      for (var kl = 0; kl < Math.min(2, kLines.length); kl++) {
        ctx.fillText(kLines[kl], kx + 40, ky + 128 + kl * (isKo ? 58 : 68));
      }
      if (kLines.length === 1) {
        ctx.fillStyle = COL.muted;
        ctx.font = '400 ' + (isKo ? 22 : 22) + 'px ' + FONT_BODY;
        ctx.fillText(model.y2027Sub || '', kx + 40, ky + 178);
      }

      // 9 ── Footer
      ornament(ctx, 540, 1660, 240);
      ctx.textAlign = 'center';
      ctx.fillStyle = COL.goldBright;
      ctx.font = '600 32px ' + FONT_DISPLAY;
      spacedText(ctx, model.footer || 'Insaengspo · Korean Saju · 인생스포', 540, 1722, 2, 'center');

      ctx.fillStyle = 'rgba(247,243,234,0.6)';
      fitSingleLine(ctx, model.disclaimer || 'For reflection & entertainment purposes only.', 900, 22, 15, '400', FONT_BODY);
      ctx.fillText(model.disclaimer || 'For reflection & entertainment purposes only.', 540, 1772);
      fitSingleLine(ctx, model.disclaimer2 || 'Not medical, legal, or financial advice.', 900, 22, 15, '400', FONT_BODY);
      ctx.fillText(model.disclaimer2 || 'Not medical, legal, or financial advice.', 540, 1806);

      ctx.fillStyle = 'rgba(216,180,106,0.55)';
      ctx.font = '600 18px ' + FONT_BODY;
      spacedText(ctx, 'INSAENGSPO · 인생스포', 540, 1854, 8, 'center');
    };
  }

  global.ShareCard = {
    render: function (canvas, model) {
      return draw(model)(canvas);
    },
    toBlob: function (canvas) {
      return new Promise(function (resolve) { canvas.toBlob(resolve, 'image/png'); });
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
