/* 딴짓플레이 — 사용 이벤트 추적 (GA4)
   calc_used : 계산기가 실제로 돌아간 순간 (기본값 그대로의 첫 화면 자동 계산은 제외)
   result_copy : 결과 복사 버튼
   related_click : 연관 계산기 카드 클릭
   전송은 gtag('event', ...) 로만 하고, 값은 서버로 보내지 않는다. */
(function () {
  "use strict";

  function send(name, params) {
    try {
      if (typeof window.gtag === "function") {
        window.gtag("event", name, params);
      } else if (window.dataLayer) {
        window.dataLayer.push(Object.assign({ event: name }, params));
      }
    } catch (e) { /* 추적 실패가 계산을 막지 않게 */ }
  }

  function slug() {
    var p = location.pathname.replace(/index\.html$/, "").replace(/^\/+|\/+$/g, "");
    return p || "home";
  }

  /* ---- 입력값이 기본값에서 바뀌었는지 ---- */
  var initial = null;

  function snapshot() {
    var out = [];
    var inputs = document.querySelectorAll("main input, main select, main textarea");
    for (var i = 0; i < inputs.length; i++) {
      var el = inputs[i];
      if (el.type === "checkbox" || el.type === "radio") out.push(el.checked ? "1" : "0");
      else out.push(String(el.value));
    }
    var segs = document.querySelectorAll("main .segmented button");
    for (var j = 0; j < segs.length; j++) {
      out.push(segs[j].getAttribute("aria-pressed") === "true" ? "1" : "0");
    }
    return out;
  }

  function hasInput() {
    if (!initial) return false;
    var now = snapshot();
    if (now.length !== initial.length) return true;
    for (var i = 0; i < now.length; i++) {
      if (now[i] !== initial[i]) return true;
    }
    return false;
  }

  /* ---- calc_used (짧은 간격의 중복 전송은 합친다) ---- */
  var lastSent = 0;

  function calcUsed(trigger) {
    var now = Date.now();
    if (now - lastSent < 1500) return;
    lastSent = now;
    var box = document.getElementById("resultBox");
    var shown = box ? !box.hasAttribute("hidden") : true;
    send("calc_used", {
      calc_name: slug(),
      has_input: hasInput(),
      result_shown: shown,
      trigger: trigger
    });
  }

  function resultVisible() {
    var box = document.getElementById("resultBox");
    return box ? !box.hasAttribute("hidden") : true;
  }

  document.addEventListener("DOMContentLoaded", function () {
    initial = snapshot();
  });

  /* 버튼형 계산기: [계산하기] 클릭 */
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;

    var runBtn = t.closest("#calcBtn, [data-calc-run]");
    if (runBtn) {
      setTimeout(function () {
        if (resultVisible()) calcUsed("button");
      }, 80);
      return;
    }

    var copyBtn = t.closest("#copyBtn, [data-copy-result]");
    if (copyBtn) {
      send("result_copy", { calc_name: slug() });
      return;
    }

    var card = t.closest(".tool-card");
    if (card) {
      var to = (card.getAttribute("href") || "")
        .replace(/^\.\.\//, "")
        .replace(/^(\.\/)?index\.html$/, "")
        .replace(/\/index\.html$/, "")
        .replace(/\/$/, "");
      send("related_click", { from: slug(), to: to || "home" });
    }
  }, true);

  /* 입력 즉시 계산되는 계산기: 값이 바뀌고 결과가 떠 있으면 1회 */
  var timer = null;

  function onEdit(e) {
    var el = e.target;
    if (!el || !el.closest || !el.closest("main .tool-shell")) return;
    if (el.closest(".preset-bar")) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () {
      if (hasInput() && resultVisible()) calcUsed("input");
    }, 900);
  }

  document.addEventListener("input", onEdit, true);
  document.addEventListener("change", onEdit, true);

  window.djTrack = send;
  window.djCalcUsed = calcUsed;
})();
