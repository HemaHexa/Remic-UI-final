/** Bond Trader prepayment formulas — PP-1 / PP-2 / PP-3. */

const PP_FORMULAS = [
  {
    id: "cpr-to-smm",
    label: "CPR → SMM",
    icon: "%",
    description: "Convert annual Conditional Prepayment Rate into a monthly Single Monthly Mortality rate.",
    path: "/api/prepayment/formulas/cpr-to-smm",
    fields: [
      { id: "cpr", label: "CPR (fraction)", type: "number", value: 0.06, step: "0.001" },
      { id: "as_percent", label: "CPR is percent points?", type: "checkbox", value: false },
    ],
    defaultsFromDeal() {
      return { cpr: 0.06, as_percent: false };
    },
  },
  {
    id: "scheduled-principal-collateral",
    label: "Scheduled Principal",
    icon: "▣",
    description: "Calculate scheduled monthly principal using collateral balance, WAC and remaining term.",
    path: "/api/prepayment/formulas/scheduled-principal-collateral",
    requires: { collateral: true },
    fields: [
      { id: "balance", label: "Balance (t−1)", prefix: "$", type: "number", value: 1000000 },
      { id: "wac_pct", label: "WAC %", suffix: "%", type: "number", value: 6 },
      { id: "remaining_term_months", label: "Remaining term n", suffix: "mo", type: "number", value: 360 },
    ],
    defaultsFromDeal() {
      const pool = currentPool();
      if (!pool) return { remaining_term_months: 360 };
      return {
        balance: pool.balance,
        wac_pct: pool.wac_pct ?? pool.net_rate_pct ?? 6,
        remaining_term_months: pool.remaining_term ?? 360,
      };
    },
  },
  {
    id: "asset-principal-with-smm",
    label: "Asset Principal",
    icon: "▣",
    description: "Calculate asset principal after scheduled principal and SMM-based prepayments.",
    path: "/api/prepayment/formulas/asset-principal-with-smm",
    requires: { collateral: true },
    fields: [
      { id: "beginning_balance", label: "Beginning Balance", prefix: "$", type: "number", value: 1000000 },
      { id: "scheduled_principal", label: "Scheduled Principal", prefix: "$", type: "number", value: 1000 },
      { id: "smm", label: "SMM (fraction)", suffix: "%", type: "number", value: 0.005, step: "0.0001" },
    ],
    defaultsFromDeal() {
      const pool = currentPool();
      const row = firstScheduleRow();
      return {
        beginning_balance: pool?.balance ?? row?.beginning_bal,
        scheduled_principal: collateralScheduledPrincipal() ?? 1000,
        smm: row?.smm ?? 0.005143,
      };
    },
  },
];

let activePpFormula = PP_FORMULAS[0].id;

function ppEligibility() {
  return PP_FORMULAS.find((f) => f.id === activePpFormula)?.requires || {};
}

function applyPpDealDefaults() {
  const formula = PP_FORMULAS.find((f) => f.id === activePpFormula);
  if (!formula?.defaultsFromDeal) return;
  applyFieldDefaults("pp_", formula.defaultsFromDeal());
}

function renderPpFormulaUI() {
  const tabs = document.getElementById("ppFormulaTabs");
  const panel = document.getElementById("ppFormulaPanel");
  if (!tabs || !panel) return;

  tabs.innerHTML = PP_FORMULAS.map(
    (f) => {
      const active = f.id === activePpFormula;
      return `<button type="button" role="tab" aria-selected="${active}" class="tab flex min-h-[134px] min-w-0 cursor-pointer flex-col items-start gap-[9px] rounded-lg border p-3.5 text-left transition-colors ${active ? "border-navy bg-navy text-white" : "border-line bg-white text-[#596275] hover:border-[#aab6ca] hover:bg-[#f8f9fb]"}" data-id="${f.id}">
        <span class="grid h-9 w-9 place-items-center rounded-lg text-xl font-bold ${active ? "bg-[#33466f] text-white" : "bg-[#f1f3f7] text-[#596275]"}" aria-hidden="true">${f.icon}</span>
        <span class="text-[13.26px] font-semibold">${f.label}</span>
        <span class="text-[11.73px] leading-[1.45] text-[#718098] ${active ? "text-[#b6c1d5]" : ""}">${f.description}</span>
      </button>`;
    }
  ).join("");

  const formula = PP_FORMULAS.find((f) => f.id === activePpFormula);
  panel.innerHTML = `
    <div class="mb-[18px] flex items-center justify-between gap-3 max-[760px]:items-start">
      <div>
        <p class="m-0 text-[10.2px] font-bold uppercase tracking-[.09em] text-[#969dab]">Formula inputs</p>
        <h3 class="mt-[3px] font-heading text-[15.3px] font-semibold text-ink">${formula.label} inputs</h3>
        <p class="mt-1 text-[12.24px] leading-[1.5] text-muted">Review the prefilled values or enter your own assumptions.</p>
      </div>
      <button class="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border-0 bg-transparent px-2 py-1.5 text-xs font-semibold text-[#334155] hover:text-navy" type="button" id="ppResetButton"><span aria-hidden="true">↻</span> Reset inputs</button>
    </div>
    <div class="grid grid-cols-2 gap-4 max-[760px]:grid-cols-1">
      ${formula.fields
        .map((field) => {
          if (field.type === "checkbox") {
            return `
              <label class="flex min-h-[42px] items-center gap-2 text-xs text-[#596275]">
                <input class="h-[18px] w-[18px] accent-navy" id="pp_${field.id}" type="checkbox" ${field.value ? "checked" : ""} />
                <span>${field.label}</span>
              </label>`;
          }
          return `
            <label class="relative block min-w-0">
              <span class="absolute -top-[6px] left-2 z-[1] bg-white px-1 text-[11.22px] font-normal text-[#7a879b]">${field.label}</span>
              <span class="relative flex items-center">
                ${field.prefix ? `<span class="pointer-events-none absolute left-[11px] text-[12.24px] text-[#9299a6]">${field.prefix}</span>` : ""}
                <input class="h-[42px] w-full min-w-0 rounded-[7px] border border-[#dde2e9] bg-white px-[11px] font-sans text-[13.26px] font-medium text-ink outline-none focus:border-[#7ca9a7] focus:ring-[3px] focus:ring-[#edf6f5] ${field.prefix ? "pl-[27px]" : ""} ${field.suffix ? "pr-7" : ""}" id="pp_${field.id}" type="${field.type}" value="${field.value}" ${field.step ? `step="${field.step}"` : ""} />
                ${field.suffix ? `<span class="pointer-events-none absolute right-[11px] text-[12.24px] text-[#9299a6]">${field.suffix}</span>` : ""}
              </span>
            </label>`;
        })
        .join("")}
    </div>
    <div class="mt-5 flex items-center justify-between gap-3 max-[760px]:items-stretch max-[760px]:flex-col">
      <span class="m-0 text-[11.22px] text-[#78869c]">Inputs are sent to the selected formula endpoint.</span>
      <button class="inline-flex h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[7px] border-0 bg-navy px-[17px] text-[12.24px] font-bold text-white hover:bg-[#223969] disabled:cursor-wait disabled:opacity-[.65] max-[760px]:w-full" type="button" id="ppCalcButton">
        <span class="inline-grid h-[15px] w-[15px] place-items-center rounded-full bg-white/15 text-[9px]">▶</span> Calculate
      </button>
    </div>
  `;

  tabs.querySelectorAll(".tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      activePpFormula = btn.dataset.id;
      setFormulaEligibility(ppEligibility);
      renderPpFormulaUI();
    });
  });
  document.getElementById("ppResetButton").addEventListener("click", () => {
    formula.fields.forEach((field) => {
      const input = document.getElementById(`pp_${field.id}`);
      if (field.type === "checkbox") input.checked = Boolean(field.value);
      else input.value = field.value;
    });
    applyPpDealDefaults();
  });
  document.getElementById("ppCalcButton").addEventListener("click", runPpFormula);
  applyPpDealDefaults();
}

async function runPpFormula() {
  const formula = PP_FORMULAS.find((f) => f.id === activePpFormula);
  const button = document.getElementById("ppCalcButton");
  const output = document.getElementById("ppFormulaOutput");
  const payload = {};
  formula.fields.forEach((field) => {
    const el = document.getElementById(`pp_${field.id}`);
    if (field.type === "checkbox") payload[field.id] = el.checked;
    else payload[field.id] = el.value === "" ? "" : Number(el.value);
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

setFormulaEligibility(ppEligibility);
renderPpFormulaUI();
initDealSelectors({
  onContextChange() {
    applyPpDealDefaults();
  },
});
