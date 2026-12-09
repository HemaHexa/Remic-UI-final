export default function CalculatorTabs({ tabsId, panelId, outputId, title, page }) {
  const methodTitle = {
    cashflow: 'Choose a calculation method',
    waterfall: 'Choose a waterfall method',
    prepayment: 'Choose a prepayment method',
  }[page];
  const outputTitle = page === 'cashflow' ? 'Calculation result' : `${title.split(' ')[0]} result`;
  const outputLabel = page === 'cashflow' ? 'Output' : 'Calculation output';

  return (
    <>
      <section className="mb-[18px] mt-5 w-full rounded-xl border border-line bg-white px-[22px] pb-[22px] pt-5 max-[760px]:px-4 max-[760px]:py-[18px]">
        <div className="mb-[18px] flex items-center justify-between gap-4">
          <div>
            <p className="mb-[5px] text-[10.2px] font-bold uppercase tracking-[.09em] text-[#969dab]">Formula library</p>
            <h2 className="m-0 font-heading text-[15.3px] font-bold text-ink">{methodTitle}</h2>
          </div>
          <span className="shrink-0 rounded-full bg-[#f1f4f8] px-[10px] py-[5px] text-[11.22px] font-bold text-[#475569]">3 methods</span>
        </div>
        <div className="grid grid-cols-3 gap-[13px] max-[760px]:grid-cols-1" id={tabsId} role="tablist" aria-label={`${title} calculator formulas`} />
        <div id={panelId} className="mt-6 border-t border-line pt-[22px]" />
      </section>
      <section className="mb-[18px] w-full rounded-xl border border-line bg-white px-[22px] py-5 max-[760px]:px-4 max-[760px]:py-[18px]">
        <div className="border-b border-line pb-4">
          <p className="mb-[5px] text-[10.2px] font-bold uppercase tracking-[.09em] text-[#969dab]">{outputLabel}</p>
          <h2 className="m-0 font-heading text-[15.3px] font-bold text-ink">{outputTitle}</h2>
          <p className="mb-0 mt-[5px] text-[12.24px] leading-[1.5] text-muted">The API response is presented below in a readable format.</p>
        </div>
        <div className="min-h-[140px] pt-4" id={outputId}>
          <div className="flex min-h-[125px] flex-col items-center justify-center gap-2 text-center text-muted">
            <span className="grid h-[42px] w-[42px] place-items-center rounded-full bg-[#eef2f7] text-[18px] text-navy" aria-hidden="true">▦</span>
            <strong className="text-[13.26px] font-semibold text-ink">No calculation yet</strong>
            <span className="text-[12.24px]">Choose a formula, review the inputs and select Calculate to view the result.</span>
          </div>
        </div>
      </section>
    </>
  );
}
