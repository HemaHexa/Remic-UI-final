/** Bond Trader cashflow formulas — CF-1 / CF-2 / CF-3. */

const CF_FORMULAS = [
  {
    id: "monthly-interest-universal",
    label: "Monthly Interest",
    icon: "%",
    description: "Calculate monthly interest from prior balance and coupon rate.",
    path: "/api/cashflow/formulas/monthly-interest-universal",
    fields: [
      { id: "balance_prior", label: "Balance Prior", displayLabel: "Prior balance", prefix: "$", type: "number", value: 1000000 },
      { id: "coupon_pct", label: "Coupon %", displayLabel: "Coupon rate", suffix: "%", type: "number", value: 5.5 },
    ],
    defaultsFromDeal() {
      const cls = classFieldDefaults();
      if (!cls.balance) return {};
      return {
        balance_prior: cls.balance,
        coupon_pct: cls.coupon_pct,
      };
    },
  },
  {
    id: "floating-rate-coupon-reset",
    label: "Floater Reset",
    icon: "↻",
    description: "Determine a floating coupon using SOFR, spread, floor and cap.",
    path: "/api/cashflow/formulas/floating-rate-coupon-reset",
    fields: [
      { id: "sofr_pct", label: "SOFR %", displayLabel: "SOFR rate", suffix: "%", type: "number", value: 4.5, step: "0.001" },
      { id: "spread_pct", label: "Spread %", displayLabel: "Spread", suffix: "%", type: "number", value: 0.45, step: "0.001" },
      { id: "floor_pct", label: "Floor %", displayLabel: "Rate floor", suffix: "%", type: "number", value: 0 },
      { id: "cap_pct", label: "Cap %", displayLabel: "Rate cap", suffix: "%", type: "number", value: 10 },
    ],
    defaultsFromDeal() {
      const t = currentTranche();
      if (!t) return {};
      const parsed = parseRateFormula(t.int_rate_formula);
      return {
        sofr_pct: 4.3,
        spread_pct: parsed.margin_pct ?? t.coupon_pct ?? 0.45,
        floor_pct: parsePctish(t.min_rate_pct) ?? 0,
        cap_pct: parsePctish(t.max_rate_pct) ?? 10,
      };
    },
  },
  {
    id: "accrued-interest",
    label: "Accrued Interest",
    icon: "▦",
    description: "Calculate interest accrued over a specified number of days.",
    path: "/api/cashflow/formulas/accrued-interest",
    fields: [
      { id: "coupon", label: "Coupon", displayLabel: "Coupon rate", suffix: "%", type: "number", value: 5.5, step: "0.001" },
      { id: "days", label: "Days (d)", displayLabel: "Accrual days", type: "number", value: 15 },
    ],
    defaultsFromDeal() {
      const cls = classFieldDefaults();
      return {
        coupon: cls.coupon_pct ?? 5.5,
        days: 15,
      };
    },
  },
];

let activeCfFormula = CF_FORMULAS[0].id;

function cfEligibility() {
  return CF_FORMULAS.find((f) => f.id === activeCfFormula)?.requires || {};
}

function applyCfDealDefaults() {
  const formula = CF_FORMULAS.find((f) => f.id === activeCfFormula);
  if (!formula?.defaultsFromDeal) return;
  applyFieldDefaults("cf_", formula.defaultsFromDeal());
}

function renderCfFormulaUI() {
  const tabs = document.getElementById("cfFormulaTabs");
  const panel = document.getElementById("cfFormulaPanel");
  if (!tabs || !panel) return;

  tabs.innerHTML = CF_FORMULAS.map(
    (f) => {
      const active = f.id === activeCfFormula;
      return `<button type="button" role="tab" aria-selected="${active}" class="tab flex min-h-[134px] min-w-0 cursor-pointer flex-col items-start gap-[9px] rounded-lg border p-3.5 text-left transition-colors ${active ? "border-navy bg-navy text-white" : "border-line bg-white text-[#596275] hover:border-[#aab6ca] hover:bg-[#f8f9fb]"}" data-id="${f.id}">
        <span class="grid h-9 w-9 place-items-center rounded-lg text-xl font-bold ${active ? "bg-[#33466f] text-white" : "bg-[#f1f3f7] text-[#596275]"}" aria-hidden="true">${f.icon}</span>
        <span class="text-[13.26px] font-semibold">${f.label}</span>
        <span class="text-[11.73px] leading-[1.45] text-[#718098] ${active ? "text-[#b6c1d5]" : ""}">${f.description}</span>
      </button>`;
    }
  ).join("");

  const formula = CF_FORMULAS.find((f) => f.id === activeCfFormula);
  panel.innerHTML = `
    <div class="mb-[18px] flex items-center justify-between gap-3 max-[760px]:items-start">
      <div>
        <p class="m-0 text-[10.2px] font-bold uppercase tracking-[.09em] text-[#969dab]">Formula inputs</p>
        <h3 class="mt-[3px] font-heading text-[15.3px] font-semibold text-ink">${formula.label} inputs</h3>
        <p class="mt-1 text-[12.24px] leading-[1.5] text-muted">${formula.description}</p>
      </div>
      <button class="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border-0 bg-transparent px-2 py-1.5 text-xs font-semibold text-[#334155] hover:text-navy" type="button" id="cfResetButton"><span aria-hidden="true">↻</span> Reset inputs</button>
    </div>
    <div class="grid grid-cols-2 gap-4 max-[760px]:grid-cols-1">
      ${formula.fields
        .map((field) => `
            <label class="relative block min-w-0">
              <span class="absolute -top-[6px] left-2 z-[1] bg-white px-1 text-[11.22px] font-normal text-[#7a879b]">${field.displayLabel || field.label}</span>
              <span class="relative flex items-center">
                ${field.prefix ? `<span class="pointer-events-none absolute left-[11px] text-[12.24px] text-[#9299a6]">${field.prefix}</span>` : ""}
                <input class="h-[42px] w-full min-w-0 rounded-[7px] border border-[#dde2e9] bg-white px-[11px] font-sans text-[13.26px] font-medium text-ink outline-none focus:border-[#7ca9a7] focus:ring-[3px] focus:ring-[#edf6f5] ${field.prefix ? "pl-[27px]" : ""} ${field.suffix ? "pr-7" : ""}" id="cf_${field.id}" type="${field.type}" value="${field.value}" ${field.step ? `step="${field.step}"` : ""} />
                ${field.suffix ? `<span class="pointer-events-none absolute right-[11px] text-[12.24px] text-[#9299a6]">${field.suffix}</span>` : ""}
              </span>
            </label>`)
        .join("")}
    </div>
    <div class="mt-5 flex items-center justify-between gap-3 max-[760px]:items-stretch max-[760px]:flex-col">
      <span class="m-0 text-[11.22px] text-[#78869c]">Inputs are sent to the selected formula endpoint.</span>
      <button class="inline-flex h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[7px] border-0 bg-navy px-[17px] text-[12.24px] font-bold text-white hover:bg-[#223969] disabled:cursor-wait disabled:opacity-[.65] max-[760px]:w-full" type="button" id="cfCalcButton">
        <span class="inline-grid h-[15px] w-[15px] place-items-center rounded-full bg-white/15 text-[9px]">▶</span> Calculate
      </button>
    </div>
  `;

  tabs.querySelectorAll(".tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCfFormula = btn.dataset.id;
      setFormulaEligibility(cfEligibility);
      renderCfFormulaUI();
    });
  });
  document.getElementById("cfResetButton").addEventListener("click", () => {
    formula.fields.forEach((field) => {
      const input = document.getElementById(`cf_${field.id}`);
      if (input) input.value = field.value;
    });
    applyCfDealDefaults();
  });
  document.getElementById("cfCalcButton").addEventListener("click", runCfFormula);
  applyCfDealDefaults();
}

async function runCfFormula() {
  const formula = CF_FORMULAS.find((f) => f.id === activeCfFormula);
  const button = document.getElementById("cfCalcButton");
  const output = document.getElementById("cfFormulaOutput");
  const payload = {};
  formula.fields.forEach((field) => {
    const el = document.getElementById(`cf_${field.id}`);
    payload[field.id] = el.value === "" ? "" : Number(el.value);
  });

  setButtonLoading(button, true);
  try {
    output.innerHTML = "";
    const data = await apiPost(formula.path, payload);
    renderReadableResult(output, data, { title: formula.label });
    showToast(`${formula.label} calculated`);
  } catch (error) {
    output.innerHTML = `<p class="mb-0 text-[12.24px] leading-[1.55] text-muted">${error.message}</p>`;
    showToast(error.message);
  } finally {
    setButtonLoading(button, false, '<span class="inline-grid h-[15px] w-[15px] place-items-center rounded-full bg-white/15 text-[9px]">▶</span> Calculate');
  }
}

setFormulaEligibility(cfEligibility);
renderCfFormulaUI();
initDealSelectors({
  onContextChange() {
    applyCfDealDefaults();
  },
});
