(function () {
  "use strict";

  const calculateBtn = document.getElementById("calculateBtn");
  const inputValueEl = document.getElementById("inputValue");
  const unitEl = document.getElementById("unit");
  const resultMB = document.getElementById("resultMB");
  const resultGB = document.getElementById("resultGB");
  const resultTB = document.getElementById("resultTB");
  const toggle = document.querySelector(".explanation h3");
  const explanation = document.querySelector(".explanation");

  if (!calculateBtn || !inputValueEl || !unitEl || !resultMB) return;

  /* ---------------- 单位切换（分段按钮） ---------------- */
  const unitOptions = Array.prototype.slice.call(document.querySelectorAll(".unit-opt"));

  unitOptions.forEach(function (btn) {
    btn.addEventListener("click", function () {
      unitEl.value = btn.dataset.bytes;

      unitOptions.forEach(function (item) {
        const active = item === btn;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });

      // 已经有输入时立刻按新单位重算，不用再点一次换算
      if (inputValueEl.value.trim() !== "") calculate();
    });
  });

  /* ---------------- 内联错误提示（取代 alert） ---------------- */
  const errorEl = document.createElement("p");
  errorEl.className = "field-error";
  errorEl.setAttribute("role", "alert");
  errorEl.hidden = true;

  const errorHost = inputValueEl.closest(".input-group") || inputValueEl.parentElement;
  if (errorHost) errorHost.appendChild(errorEl);

  function showError(message) {
    errorEl.textContent = message;
    errorEl.hidden = false;
  }

  function clearError() {
    errorEl.textContent = "";
    errorEl.hidden = true;
  }

  function clearResults() {
    [resultMB, resultGB, resultTB].forEach(function (el) {
      if (el) el.textContent = "—";
    });
  }

  /* ---------------- 数值格式化 ---------------- */
  // 小到 0.01 以下时显示 "< 0.01"，避免出现误导性的 0.00
  function formatValue(value, unit) {
    if (!Number.isFinite(value) || value <= 0) return "0 " + unit;
    if (value < 0.01) return "< 0.01 " + unit;
    if (value >= 1e21) return value.toExponential(2) + " " + unit;
    return value.toFixed(2) + " " + unit;
  }

  /* ---------------- 输入约束 ---------------- */
  // 只接受纯数字：小数、负号、科学计数法一律拒绝，而不是把 "12.5" 拼成 "125"
  function sanitize(raw) {
    const value = String(raw).trim();
    if (value === "") return { ok: true, value: "" };
    if (!/^\d+$/.test(value)) return { ok: false, value: "" };
    if (value.length > 15) return { ok: false, value: value.slice(0, 15) };
    return { ok: true, value: value };
  }

  inputValueEl.addEventListener("keydown", function (event) {
    if (["-", "+", ".", "e", "E", ","].includes(event.key)) {
      event.preventDefault();
      showError("只能输入整数");
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      calculate();
    }
  });

  inputValueEl.addEventListener("input", function () {
    const result = sanitize(this.value);

    if (!result.ok) {
      this.value = result.value;
      clearResults();
      showError(result.value ? "数字太长了" : "只能输入整数");
      return;
    }

    clearError();
  });

  /* ---------------- 计算 ---------------- */
  function calculate() {
    const bytesPerUnit = Number(unitEl.value);
    const inputValue = Number(inputValueEl.value);

    if (
      inputValueEl.value.trim() === "" ||
      !Number.isSafeInteger(inputValue) ||
      inputValue < 0 ||
      !Number.isFinite(bytesPerUnit) ||
      bytesPerUnit <= 0
    ) {
      clearResults();
      showError("请输入大于等于 0 的整数");
      inputValueEl.focus();
      return;
    }

    clearError();

    const totalBytes = inputValue * bytesPerUnit;

    resultMB.textContent = formatValue(totalBytes / Math.pow(1024, 2), "MiB");
    if (resultGB) resultGB.textContent = formatValue(totalBytes / Math.pow(1024, 3), "GiB");
    if (resultTB) resultTB.textContent = formatValue(totalBytes / Math.pow(1024, 4), "TiB");
  }

  calculateBtn.addEventListener("click", calculate);

  /* ---------------- 折叠说明：可键盘操作 ---------------- */
  if (toggle && explanation) {
    toggle.setAttribute("role", "button");
    toggle.setAttribute("tabindex", "0");
    toggle.setAttribute("aria-expanded", "false");

    const content = explanation.querySelector(".explanation-content");
    if (content) {
      content.id = content.id || "explanationContent";
      toggle.setAttribute("aria-controls", content.id);
    }

    const toggleExplanation = function () {
      const open = explanation.classList.toggle("active");
      toggle.setAttribute("aria-expanded", String(open));
      if (content) content.hidden = !open;
    };

    toggle.addEventListener("click", toggleExplanation);
    toggle.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleExplanation();
      }
    });
  }
})();
