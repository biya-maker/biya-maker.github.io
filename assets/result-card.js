/* 딴짓플레이 — 결과 카드 이미지(PNG) 생성기
   · 외부 라이브러리·CDN 없이 브라우저 Canvas API만으로 그린다.
   · 1080×1350(4:5) — 인스타그램·카카오톡 공유에 적합한 비율.
   · 결과 화면의 버튼에 data-result-card='{"test":"...","title":"#rGrade","score":"#rScore",...}'
     를 적으면 자동으로 연결된다. 값이 '#'으로 시작하면 그 선택자의 글자를 읽는다. */
(function () {
  "use strict";

  var W = 1080, H = 1350, PAD = 84, INNER = W - PAD * 2;
  var STACK = '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", '
    + '"Noto Sans KR", "Noto Sans CJK KR", system-ui, sans-serif';

  var C = {
    ink: "#191f28",
    ink2: "#4e5968",
    ink3: "#8b95a1",
    line: "#e5e8eb",
    brand: "#3182f6",
    brandDark: "#1b64da",
    brandSoft: "#e8f3ff",
    accent: "#ff6b5e",
    accentSoft: "#fff0ee",
    white: "#ffffff"
  };

  function font(size, weight) {
    return (weight || 700) + " " + size + "px " + STACK;
  }

  function roundRect(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  /* 글자를 maxWidth 안에서 줄바꿈. 공백 우선, 없으면 글자 단위(한국어). */
  function wrap(ctx, text, maxWidth) {
    var out = [];
    String(text || "").split(/\n/).forEach(function (paragraph) {
      var line = "";
      var chars = Array.from(paragraph);
      for (var i = 0; i < chars.length; i++) {
        var ch = chars[i];
        var test = line + ch;
        if (ctx.measureText(test).width > maxWidth && line) {
          var cut = line.lastIndexOf(" ");
          if (cut > line.length * 0.4) {
            out.push(line.slice(0, cut).trim());
            line = line.slice(cut + 1) + ch;
          } else {
            out.push(line);
            line = ch === " " ? "" : ch;
          }
        } else {
          line = test;
        }
      }
      if (line.trim()) out.push(line.trim());
      else if (!paragraph.trim()) out.push("");
    });
    return out;
  }

  function cutLines(lines, n) {
    if (lines.length <= n) return lines;
    var out = lines.slice(0, n);
    out[n - 1] = out[n - 1].replace(/\s+$/, "") + "…";
    return out;
  }

  function drawBackground(ctx) {
    var g = ctx.createLinearGradient(0, 0, W * 0.3, H);
    g.addColorStop(0, "#eff6ff");
    g.addColorStop(0.45, "#ffffff");
    g.addColorStop(1, "#fff7f5");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    var glow = ctx.createRadialGradient(W - 60, 40, 0, W - 60, 40, 640);
    glow.addColorStop(0, "rgba(49,130,246,0.16)");
    glow.addColorStop(1, "rgba(49,130,246,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    var warm = ctx.createRadialGradient(40, H - 40, 0, 40, H - 40, 560);
    warm.addColorStop(0, "rgba(255,107,94,0.14)");
    warm.addColorStop(1, "rgba(255,107,94,0)");
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, W, H);
  }

  function drawHeader(ctx, cfg) {
    /* 로고 마크 */
    var mg = ctx.createLinearGradient(PAD, 88, PAD + 84, 88 + 84);
    mg.addColorStop(0, C.brand);
    mg.addColorStop(1, C.brandDark);
    ctx.fillStyle = mg;
    roundRect(ctx, PAD, 88, 84, 84, 24);
    ctx.fill();
    ctx.fillStyle = C.white;
    ctx.font = font(44, 800);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("딴", PAD + 42, 88 + 45);

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = C.ink;
    ctx.font = font(38, 800);
    ctx.fillText("딴짓플레이", PAD + 104, 128);
    ctx.fillStyle = C.ink3;
    ctx.font = font(21, 500);
    ctx.fillText("DDANJIT PLAY  ·  생활 계산기와 가벼운 테스트", PAD + 104, 162);

    /* 오른쪽 구분 배지 */
    var label = cfg.badge || "RESULT CARD";
    ctx.font = font(20, 700);
    var tw = ctx.measureText(label).width;
    var bw = tw + 40;
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.strokeStyle = "rgba(49,130,246,0.25)";
    ctx.lineWidth = 2;
    roundRect(ctx, W - PAD - bw, 104, bw, 52, 26);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = C.brandDark;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, W - PAD - bw / 2, 104 + 27);

    ctx.strokeStyle = C.line;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(PAD, 236);
    ctx.lineTo(W - PAD, 236);
    ctx.stroke();
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }

  function drawFooter(ctx, cfg) {
    var y = H - 96;
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(PAD, y - 54);
    ctx.lineTo(W - PAD, y - 54);
    ctx.stroke();

    ctx.fillStyle = C.ink3;
    ctx.font = font(26, 500);
    ctx.textAlign = "left";
    ctx.fillText(cfg.url || "biya-maker.github.io", PAD, y);

    ctx.textAlign = "right";
    ctx.fillStyle = C.brandDark;
    ctx.font = font(26, 700);
    ctx.fillText("딴짓플레이에서 해보기", W - PAD, y);

    var strip = ctx.createLinearGradient(0, 0, W, 0);
    strip.addColorStop(0, C.brand);
    strip.addColorStop(0.6, C.brandDark);
    strip.addColorStop(1, C.accent);
    ctx.fillStyle = strip;
    ctx.fillRect(0, H - 12, W, 12);
  }

  /* 본문 블록을 재어 가운데 정렬한다 */
  function build(ctx, cfg) {
    var blocks = [];
    var test = String(cfg.test || "").trim();
    if (test) {
      blocks.push({
        type: "kicker", text: test,
        font: font(33, 700), color: C.brandDark, height: 44, gap: 28,
        align: "left", size: 33
      });
    }

    var title = String(cfg.title || "").trim();
    if (title) {
      var titleW = cfg.emoji ? INNER - 236 : INNER;
      var tSize = 86;
      ctx.font = font(tSize, 800);
      var tLines = wrap(ctx, title, titleW);
      if (tLines.length > 3) { tSize = 72; ctx.font = font(tSize, 800); tLines = wrap(ctx, title, titleW); }
      if (tLines.length > 4) { tSize = 62; ctx.font = font(tSize, 800); tLines = wrap(ctx, title, titleW); }
      if (tLines.length > 5) tLines = cutLines(tLines, 5);
      blocks.push({
        type: "lines", lines: tLines, font: font(tSize, 800), color: C.ink,
        lineHeight: Math.round(tSize * 1.16), size: tSize, gap: 26,
        height: tLines.length * Math.round(tSize * 1.16)
      });
    }

    var meta = String(cfg.meta || "").trim();
    if (meta) {
      blocks.push({ type: "pill", text: meta, font: font(26, 700), height: 56, gap: 22, color: C.brandDark, bg: C.brandSoft });
    }

    var score = String(cfg.score === 0 || cfg.score ? cfg.score : "").trim();
    if (score) {
      blocks.push({
        type: "score", text: score, label: cfg.scoreLabel || "점",
        height: 200, gap: 26
      });
    }

    var summary = String(cfg.summary || "").trim();
    if (summary) {
      ctx.font = font(37, 500);
      var sLines = wrap(ctx, summary, INNER);
      if (sLines.length > 4) sLines = cutLines(sLines, 4);
      blocks.push({
        type: "lines", lines: sLines, font: font(37, 500), color: C.ink2,
        lineHeight: 58, size: 37, gap: 26, height: sLines.length * 58
      });
    }

    var extra = String(cfg.extra || "").trim();
    if (extra) {
      ctx.font = font(32, 600);
      var eLines = wrap(ctx, extra, INNER);
      if (eLines.length > 2) eLines = cutLines(eLines, 2);
      blocks.push({
        type: "lines", lines: eLines, font: font(32, 600), color: C.ink2,
        lineHeight: 50, size: 32, gap: 22, height: eLines.length * 50
      });
    }

    var tags = Array.isArray(cfg.tags) ? cfg.tags.filter(Boolean).slice(0, 5) : [];
    if (tags.length) {
      ctx.font = font(25, 700);
      var rows = [], cur = [], x = 0;
      tags.forEach(function (t) {
        var w = ctx.measureText(t).width + 44;
        if (x + w > INNER && cur.length) { rows.push(cur); cur = []; x = 0; }
        cur.push({ text: t, width: w });
        x += w + 12;
      });
      if (cur.length) rows.push(cur);
      if (rows.length > 2) rows = rows.slice(0, 2);
      var tagH = rows.length * 56 - 12;
      blocks.push({ type: "tags", rows: rows, height: tagH, gap: 24 });
    }

    var top = 336, availBottom = H - 176;
    var avail = availBottom - top;
    var totalOf = function () { return blocks.reduce(function (a, b) { return a + b.height + b.gap; }, 0); };
    var total = totalOf();

    /* 넘칠 때: 조언 문단 → 요약 줄 → 태그 둘째 줄 순으로 덜어 낸다 */
    if (total > avail) {
      blocks = blocks.filter(function (b) { return b.type !== "lines" || b.size === 37; });
      total = totalOf();
    }
    if (total > avail) {
      var sb = blocks.filter(function (b) { return b.type === "lines" && b.size === 37; })[0];
      if (sb && sb.lines.length > 2) { sb.lines = cutLines(sb.lines, 2); sb.height = sb.lines.length * sb.lineHeight; }
      total = totalOf();
    }
    if (total > avail) {
      var tb = blocks.filter(function (b) { return b.type === "tags"; })[0];
      if (tb && tb.rows.length > 1) { tb.rows = tb.rows.slice(0, 1); tb.height = 44; }
      total = totalOf();
    }
    var y = top;

    /* 큰 이모지 — 오른쪽 위 빈자리를 채우는 장식 */
    if (cfg.emoji) {
      var cx = W - PAD - 92;
      var cy = top + 70;
      ctx.fillStyle = "rgba(49,130,246,0.10)";
      ctx.beginPath();
      ctx.arc(cx, cy, 92, 0, Math.PI * 2);
      ctx.fill();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "96px \"Apple Color Emoji\", \"Noto Color Emoji\", \"Segoe UI Emoji\", " + STACK;
      ctx.fillText(String(cfg.emoji).slice(0, 4), cx, cy + 4);
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
    }
    var total = blocks.reduce(function (a, b) { return a + b.height + b.gap; }, 0);
    var top = 340;
    var y = top;

    /* 큰 이모지 — 오른쪽 위 빈자리를 채우는 장식 */
    if (cfg.emoji) {
      var cx = W - PAD - 92;
      var cy = top + 70;
      ctx.fillStyle = "rgba(49,130,246,0.10)";
      ctx.beginPath();
      ctx.arc(cx, cy, 92, 0, Math.PI * 2);
      ctx.fill();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "96px \"Apple Color Emoji\", \"Noto Color Emoji\", \"Segoe UI Emoji\", " + STACK;
      ctx.fillText(String(cfg.emoji).slice(0, 4), cx, cy + 4);
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
    }

    blocks.forEach(function (b) {
      if (b.type === "kicker") {
        ctx.font = b.font;
        ctx.fillStyle = b.color;
        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";
        ctx.fillText(b.text, PAD, y + b.height - 8);
      } else if (b.type === "lines") {
        ctx.font = b.font;
        ctx.fillStyle = b.color;
        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";
        b.lines.forEach(function (line, i) {
          ctx.fillText(line, PAD, y + b.lineHeight * (i + 1) - Math.round(b.lineHeight * 0.26));
        });
      } else if (b.type === "pill") {
        ctx.font = b.font;
        var pw = ctx.measureText(b.text).width + 52;
        ctx.fillStyle = b.bg;
        roundRect(ctx, PAD, y, Math.min(pw, INNER), b.height, 28);
        ctx.fill();
        ctx.fillStyle = b.color;
        ctx.textBaseline = "middle";
        ctx.fillText(b.text, PAD + 26, y + b.height / 2 + 1);
        ctx.textBaseline = "alphabetic";
      } else if (b.type === "score") {
        ctx.textBaseline = "alphabetic";
        ctx.textAlign = "left";
        var numSize = 176;
        ctx.font = font(numSize, 800);
        var nw = ctx.measureText(b.text).width;
        var grad = ctx.createLinearGradient(PAD, y, PAD + Math.max(nw, 240), y + 180);
        grad.addColorStop(0, C.brandDark);
        grad.addColorStop(1, C.accent);
        ctx.fillStyle = grad;
        ctx.fillText(b.text, PAD, y + 168);
        ctx.font = font(44, 700);
        ctx.fillStyle = C.ink3;
        ctx.fillText(b.label, PAD + nw + 14, y + 168);
      } else if (b.type === "tags") {
        ctx.font = font(25, 700);
        b.rows.forEach(function (row, ri) {
          var rowY = y + ri * 56;
          var cx2 = PAD;
          row.forEach(function (t) {
            ctx.fillStyle = C.accentSoft;
            roundRect(ctx, cx2, rowY, t.width, 44, 22);
            ctx.fill();
            ctx.fillStyle = "#d9483c";
            ctx.textBaseline = "middle";
            ctx.fillText(t.text, cx2 + 22, rowY + 23);
            ctx.textBaseline = "alphabetic";
            cx2 += t.width + 12;
          });
        });
      }
      y += b.height + b.gap;
    });
  }

  function buildCanvas(cfg) {
    var canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext("2d");
    drawBackground(ctx);
    drawHeader(ctx, cfg || {});
    build(ctx, cfg || {});
    drawFooter(ctx, cfg || {});
    return canvas;
  }

  function fileName(cfg) {
    var base = String(cfg.file || "result").replace(/[^\w가-힣-]+/g, "-").replace(/^-+|-+$/g, "");
    return "ddanjit-" + (base || "result") + ".png";
  }

  function triggerDownload(canvas, name) {
    function withUrl(url, revoke) {
      var a = document.createElement("a");
      a.href = url;
      a.download = name;
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        document.body.removeChild(a);
        if (revoke) URL.revokeObjectURL(url);
      }, 1500);
    }
    if (canvas.toBlob) {
      canvas.toBlob(function (blob) {
        if (!blob) { withUrl(canvas.toDataURL("image/png"), false); return; }
        withUrl(URL.createObjectURL(blob), true);
      }, "image/png");
    } else {
      withUrl(canvas.toDataURL("image/png"), false);
    }
  }

  function readValue(sel) {
    if (typeof sel !== "string" || sel.charAt(0) !== "#") return sel == null ? "" : String(sel);
    var el = document.querySelector(sel);
    return el ? (el.textContent || "").replace(/\s+/g, " ").trim() : "";
  }

  function resolveConfig(raw) {
    var cfg = {};
    Object.keys(raw || {}).forEach(function (k) {
      if (k === "tags") {
        var t = raw.tags;
        if (typeof t === "string" && t.charAt(0) === "#") {
          var box = document.querySelector(t);
          cfg.tags = box ? Array.prototype.map.call(box.children, function (c) {
            return (c.textContent || "").trim();
          }).filter(Boolean) : [];
        } else if (Array.isArray(t)) {
          cfg.tags = t;
        }
      } else if (k === "lines") {
        cfg.extra = (raw.lines || []).map(readValue).filter(Boolean).join("\n");
      } else {
        cfg[k] = readValue(raw[k]);
      }
    });
    return cfg;
  }

  function save(cfg, btn) {
    var done = function () {
      var canvas = buildCanvas(cfg);
      triggerDownload(canvas, fileName(cfg));
      if (btn) {
        var original = btn.getAttribute("data-label") || btn.textContent;
        btn.setAttribute("data-label", original);
        btn.textContent = "이미지 저장됨 ✓";
        setTimeout(function () { btn.textContent = original; }, 1800);
      }
    };
    if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === "function") {
      document.fonts.ready.then(done).catch(done);
    } else {
      done();
    }
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest("[data-result-card]") : null;
    if (!btn) return;
    e.preventDefault();
    var raw;
    try {
      raw = JSON.parse(btn.getAttribute("data-result-card"));
    } catch (err) {
      return;
    }
    var cfg = resolveConfig(raw);
    if (!cfg.title && !cfg.score) cfg.title = "결과";
    save(cfg, btn);
  });

  window.SLResultCard = {
    build: buildCanvas,
    save: function (cfg, btn) { save(resolveConfig(cfg), btn); },
    version: 1
  };
})();
