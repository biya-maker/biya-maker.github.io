/* 딴짓플레이 — 모바일 첫 화면 정리
   720px 이하에서
   · 긴 도입 문단은 3줄만 보이고 '자세히 보기'로 펼친다
   · 선택 입력(field-group.is-optional)은 접어 두고 필요할 때만 펼친다
   · 계산 버튼을 누르면 결과가 화면 밖이면 결과로 부드럽게 이동한다 */
(function () {
  "use strict";

  var MQ = "(max-width: 720px)";

  function isMobile() {
    return window.matchMedia(MQ).matches;
  }

  /* ---- 1. 도입 문단 3줄 접기 ---- */
  function clampHero() {
    var p = document.querySelector(".page-head > .wrap > p, .page-head p");
    if (!p || p.dataset.clampReady) return;
    var cs = window.getComputedStyle(p);
    var line = parseFloat(cs.lineHeight) || 21;
    if (p.getBoundingClientRect().height <= line * 3.3) return;

    p.dataset.clampReady = "1";
    p.classList.add("is-clamped");

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "more-toggle";
    btn.setAttribute("aria-expanded", "false");
    btn.textContent = "자세히 보기";

    btn.addEventListener("click", function () {
      var open = p.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? "접기" : "자세히 보기";
    });

    p.parentNode.insertBefore(btn, p.nextSibling);
  }

  /* ---- 2. 선택 입력 접기 ---- */
  function setupOptional() {
    var groups = document.querySelectorAll(".field-group.is-optional");
    if (!groups.length) return;
    var last = groups[groups.length - 1];
    if (last.parentNode.querySelector(".optional-toggle")) return;

    var label = groups[0].getAttribute("data-more-label") || "선택 항목 더 넣기 (정확도 ↑)";

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "optional-toggle";
    btn.setAttribute("aria-expanded", "false");

    var span = document.createElement("span");
    span.textContent = label;
    btn.appendChild(span);

    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      span.textContent = open ? "선택 항목 접기" : label;
      for (var i = 0; i < groups.length; i++) {
        groups[i].classList.toggle("is-open", open);
      }
    });

    last.parentNode.insertBefore(btn, last.nextSibling);
  }

  /* ---- 3. 예시 버튼이 선택 항목을 채우면 그 항목을 펼친다 ---- */
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest || !t.closest(".preset-bar .btn")) return;
    var btn = t.closest(".preset-bar .btn");
    if (btn.id === "resetBtn") return;
    var raw = btn.getAttribute("data-preset");
    if (!raw) return;
    var preset;
    try { preset = JSON.parse(raw); } catch (err) { return; }
    var fields = (preset && preset.fields) || {};
    var targets = Object.keys(fields).map(function (id) {
      return document.getElementById(id);
    }).filter(Boolean);
    if (preset && preset.seg) {
      preset.seg.forEach(function (pair) {
        try {
          var el = document.querySelector(pair[1]);
          if (el) targets.push(el);
        } catch (err) { /* 잘못된 선택자는 무시 */ }
      });
    }
    var needs = targets.some(function (el) {
      return el.closest(".field-group.is-optional");
    });
    if (needs) openOptional();
  }, true);

  function openOptional() {
    var groups = document.querySelectorAll(".field-group.is-optional");
    if (!groups.length) return;
    var toggle = document.querySelector(".optional-toggle");
    if (toggle && toggle.getAttribute("aria-expanded") === "true") return;
    for (var i = 0; i < groups.length; i++) groups[i].classList.add("is-open");
    if (toggle) {
      toggle.setAttribute("aria-expanded", "true");
      var span = toggle.querySelector("span");
      if (span) span.textContent = "선택 항목 접기";
    }
  }

  /* ---- 4. 계산 후 결과로 이동 ---- */
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (!t.closest("#calcBtn, [data-calc-run]")) return;
    if (!isMobile()) return;

    setTimeout(function () {
      var box = document.getElementById("resultBox");
      if (!box || box.hasAttribute("hidden")) return;
      var top = box.getBoundingClientRect().top;
      if (top > window.innerHeight - 120) {
        box.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 120);
  }, true);

  document.addEventListener("DOMContentLoaded", function () {
    if (!isMobile()) return;
    clampHero();
    setupOptional();
  });
})();
