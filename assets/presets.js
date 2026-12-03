/* 딴짓플레이 — 대표 예시 원클릭 채우기
   버튼에 data-preset='{"fields":{...},"seg":[["#modeSeg","[data-mode=annual]"]]}' 형태로 적으면
   값을 채우고 input/change 이벤트를 보낸 뒤 계산 버튼(#calcBtn)을 눌러 결과까지 보여 준다.
   계산기마다 다른 내부 상태(세그먼트·힌트·표시 전환)는 각 페이지가 이미 입력 이벤트에 묶어 두었으므로
   같은 이벤트를 그대로 발생시켜 처리한다. */
(function () {
  "use strict";

  function fire(el, type) {
    var ev;
    try {
      ev = new Event(type, { bubbles: true });
    } catch (e) {
      ev = document.createEvent("HTMLEvents");
      ev.initEvent(type, true, false);
    }
    el.dispatchEvent(ev);
  }

  function setField(el, value) {
    if (!el) return;
    if (el.type === "checkbox" || el.type === "radio") {
      var on = value === true || value === "true" || value === "on" || value === 1 || value === "1";
      if (el.checked !== on) {
        el.checked = on;
        fire(el, "input");
        fire(el, "change");
      }
      return;
    }
    el.value = value === null || value === undefined ? "" : String(value);
    fire(el, "input");
    fire(el, "change");
  }

  function applyPreset(cfg) {
    if (!cfg || typeof cfg !== "object") return;
    /* 1) 세그먼트·탭: 페이지가 가진 클릭 처리기를 그대로 태운다 */
    (cfg.seg || []).forEach(function (pair) {
      var group = document.querySelector(pair[0]);
      if (!group) return;
      var target = group.querySelector(pair[1]);
      if (target) target.click();
    });
    /* 2) 입력값 */
    var fields = cfg.fields || {};
    Object.keys(fields).forEach(function (id) {
      setField(document.getElementById(id), fields[id]);
    });
    /* 3) 계산 실행 */
    var btn = document.getElementById("calcBtn");
    if (btn) {
      btn.click();
    } else {
      var form = document.querySelector("form");
      if (form) fire(form, "change");
    }
    /* 4) 결과로 이동 (결과 상자가 보일 때만) */
    setTimeout(function () {
      var box = document.getElementById("resultBox") || document.getElementById("results");
      if (box && !box.hidden) box.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest("[data-preset]") : null;
    if (!btn) return;
    var raw = btn.getAttribute("data-preset");
    if (!raw) return;
    e.preventDefault();
    var cfg;
    try {
      cfg = JSON.parse(raw);
    } catch (err) {
      return;
    }
    applyPreset(cfg);
    btn.setAttribute("aria-pressed", "true");
    var row = btn.parentNode;
    if (row && row.querySelectorAll) {
      Array.prototype.forEach.call(row.querySelectorAll("[data-preset]"), function (other) {
        if (other !== btn) other.removeAttribute("aria-pressed");
      });
    }
  });

  window.SLPreset = { apply: applyPreset };
})();
