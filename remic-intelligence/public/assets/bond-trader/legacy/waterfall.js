/** Bond Trader waterfall formulas — WF-1 / WF-2 / WF-3. */

const WF_FORMULAS = [
  {
    id: "pass-through-strip",
    label: "Pass-Through Strip",
    icon: "◇",
    description: "Calculate the selected class share of collateral principal.",
    path: "/api/waterfall/formulas/pass-through-strip",
    requires: { collateral: true, classBalance: true },
    fields: [
      { id: "asset_principal", label: "Asset principal", prefix: "$", type: "number", value: 1000000 },
      { id: "share_pct", label: "Share %", suffix: "%", type: "number", value: 40 },
    ],
    defaultsFromDeal() {
      const cls = classFieldDefaults();
      const asset = collateralAssetPrincipal();
      const groupBal = groupCollateralBalance();
      let share_pct = 40;
      if (cls.balance && groupBal) {
        share_pct = Math.round((Number(cls.balance) / Number(groupBal)) * 10000) / 100;
      }
      return {
        asset_principal: asset ?? cls.balance,
        share_pct,
      };
    },
  },
  {
    id: "sequential-block",
    label: "Sequential Block",
    icon: "◎",
    description: "Calculate principal allocated to a sequential block.",
    path: "/api/waterfall/formulas/sequential-block",
    requires: { collateral: true },
    fields: [
      { id: "asset_principal", label: "Asset principal", prefix: "$", type: "number", value: 1000000 },
      { id: "block_share_pct", label: "Block share %", suffix: "%", type: "number", value: 100 },
    ],
    defaultsFromDeal() {
      return {
        asset_principal: collateralAssetPrincipal() ?? 0,
        block_share_pct: 100,
      };
    },
  },
  {
    id: "balance-factor",
    label: "Balance Factor",
    icon: "Σ",
    description: "Calculate the current balance factor from original balance.",
    path: "/api/waterfall/formulas/balance-factor",
    requires: { classBalance: true },
    fields: [
      { id: "original_balance", label: "Original balance", prefix: "$", type: "number", value: 1000000 },
      { id: "factor", label: "Factor", type: "number", value: 0.95, step: "0.0001" },
    ],
    defaultsFromDeal() {
      const cls = classFieldDefaults();
      const t = currentTranche();
      const orig = Number(parseMoneyish(t?.orig_bal)) || cls.balance || 1000000;
      const current = Number(cls.balance) || orig;
      const factor = orig > 0 ? Math.round((current / orig) * 1e8) / 1e8 : 1;
      return {
        original_balance: orig,
        factor: Number.isFinite(factor) ? factor : 1,
      };
    },
  },
];

let activeWfFormula = WF_FORMULAS[0].id;

function wfEligibility() {
  return WF_FORMULAS.find((f) => f.id === activeWfFormula)?.requires || {};
}

function applyWfDealDefaults() {
  const formula = WF_FORMULAS.find((f) => f.id === activeWfFormula);
  if (!formula?.defaultsFromDeal) return;
  applyFieldDefaults("wf_", formula.defaultsFromDeal());
}

function renderWfFormulaUI() {
  const tabs = document.getElementById("wfFormulaTabs");
  const panel = document.getElementById("wfFormulaPanel");
  if (!tabs || !panel) return;

  tabs.innerHTML = WF_FORMULAS.map(
    (f) => {
      const active = f.id === activeWfFormula;
      return `<button type="button" role="tab" aria-selected="${active}" class="tab flex min-h-[134px] min-w-0 cursor-pointer flex-col items-start gap-[9px] rounded-lg border p-3.5 text-left transition-colors ${active ? "border-navy bg-navy text-white" : "border-line bg-white text-[#596275] hover:border-[#aab6ca] hover:bg-[#f8f9fb]"}" data-id="${f.id}">
        <span class="grid h-9 w-9 place-items-center rounded-lg text-xl font-bold ${active ? "bg-[#33466f] text-white" : "bg-[#f1f3f7] text-[#596275]"}" aria-hidden="true">${f.icon}</span>
        <span class="text-[13.26px] font-semibold">${f.label}</span>
        <span class="text-[11.73px] leading-[1.45] text-[#718098] ${active ? "text-[#b6c1d5]" : ""}">${f.description}</span>
      </button>`;
    }
  ).join("");

  const formula = WF_FORMULAS.find((f) => f.id === activeWfFormula);
  panel.innerHTML = `
    <div class="mb-[18px] flex items-center justify-between gap-3 max-[760px]:items-start">
      <div>
        <p class="m-0 text-[10.2px] font-bold uppercase tracking-[.09em] text-[#969dab]">Formula inputs</p>
        <h3 class="mt-[3px] font-heading text-[15.3px] font-semibold text-ink">${formula.label} inputs</h3>
        <p class="mt-1 text-[12.24px] leading-[1.5] text-muted">Review the prefilled values or enter your own assumptions.</p>
      </div>
      <button class="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border-0 bg-transparent px-2 py-1.5 text-xs font-semibold text-[#334155] hover:text-navy" type="button" id="wfResetButton"><span aria-hidden="true">↻</span> Reset inputs</button>
    </div>
    <div class="grid grid-cols-2 gap-4 max-[760px]:grid-cols-1">
      ${formula.fields
        .map((field) => `
            <label class="relative block min-w-0">
              <span class="absolute -top-[6px] left-2 z-[1] bg-white px-1 text-[11.22px] font-normal text-[#7a879b]">${field.displayLabel || field.label}</span>
              <span class="relative flex items-center">
                ${field.prefix ? `<span class="pointer-events-none absolute left-[11px] text-[12.24px] text-[#9299a6]">${field.prefix}</span>` : ""}
                <input class="h-[42px] w-full min-w-0 rounded-[7px] border border-[#dde2e9] bg-white px-[11px] font-sans text-[13.26px] font-medium text-ink outline-none focus:border-[#7ca9a7] focus:ring-[3px] focus:ring-[#edf6f5] ${field.prefix ? "pl-[27px]" : ""} ${field.suffix ? "pr-7" : ""}" id="wf_${field.id}" type="${field.type}" value="${field.value}" ${field.step ? `step="${field.step}"` : ""} />
                ${field.suffix ? `<span class="pointer-events-none absolute right-[11px] text-[12.24px] text-[#9299a6]">${field.suffix}</span>` : ""}
              </span>
            </label>`)
        .join("")}
    </div>
    <div class="mt-5 flex items-center justify-between gap-3 max-[760px]:items-stretch max-[760px]:flex-col">
      <span class="m-0 text-[11.22px] text-[#78869c]">Inputs are sent to the selected formula endpoint.</span>
      <button class="inline-flex h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[7px] border-0 bg-navy px-[17px] text-[12.24px] font-bold text-white hover:bg-[#223969] disabled:cursor-wait disabled:opacity-[.65] max-[760px]:w-full" type="button" id="wfCalcButton">
        <span class="inline-grid h-[15px] w-[15px] place-items-center rounded-full bg-white/15 text-[9px]">▶</span> Calculate
      </button>
    </div>
  `;

  tabs.querySelectorAll(".tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeWfFormula = btn.dataset.id;
      setFormulaEligibility(wfEligibility);
      renderWfFormulaUI();
    });
  });
  document.getElementById("wfResetButton").addEventListener("click", () => {
    formula.fields.forEach((field) => {
      const input = document.getElementById(`wf_${field.id}`);
      if (input) input.value = field.value;
    });
    applyWfDealDefaults();
  });
  document.getElementById("wfCalcButton").addEventListener("click", runWfFormula);
  applyWfDealDefaults();
}

async function runWfFormula() {
  const formula = WF_FORMULAS.find((f) => f.id === activeWfFormula);
  const button = document.getElementById("wfCalcButton");
  const output = document.getElementById("wfFormulaOutput");
  const payload = {};
  formula.fields.forEach((field) => {
    const el = document.getElementById(`wf_${field.id}`);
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

setFormulaEligibility(wfEligibility);
renderWfFormulaUI();
initDealSelectors({
  onContextChange() {
    applyWfDealDefaults();
  },
});
