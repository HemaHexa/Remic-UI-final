const contextCopy = {
  cashflow: {
    title: 'Select a deal and class',
    description: 'The selected class can prefill relevant formula inputs.',
  },
  waterfall: {
    title: 'Choose a deal to auto-fill',
    description: 'Selected class and collateral data can prefill waterfall inputs.',
  },
  prepayment: {
    title: 'Choose a deal to auto-fill',
    description: 'Collateral and schedule data can prefill formula inputs.',
  },
};

export default function DealSelector({ page }) {
  const { title, description } = contextCopy[page];
  const badgeLabel = page === 'cashflow' ? 'Awaiting selection' : page[0].toUpperCase() + page.slice(1);
  return (
    <section className="mb-[18px] w-full rounded-xl border border-line bg-white px-[22px] pb-[26px] pt-[22px] max-[760px]:px-4 max-[760px]:py-[18px]" id="dealSelectCard">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="m-0 text-[10.2px] font-bold uppercase tracking-[.09em] text-[#969dab]">Deal context</p>
          <h2 className="mt-[3px] font-heading text-[15.3px] font-bold text-ink">{title}</h2>
          <p className="mt-1 text-[12.24px] leading-[1.5] text-muted">{description}</p>
        </div>
        <span className="shrink-0 rounded-full border border-[#9ed5b5] bg-white px-[10px] py-1.5 text-[11.22px] font-bold text-[#087c78] max-[480px]:self-start">{badgeLabel}</span>
      </div>
      <div className="my-5 h-px bg-line" />
      <div className="grid grid-cols-3 gap-3 max-[760px]:grid-cols-1">
        <label className="min-w-0">
          <span className="sr-only">Deal</span>
          <select className="h-[42px] w-full min-w-0 rounded-[7px] border border-[#dde2e9] bg-white px-3 font-sans text-[13.26px] font-medium text-[#68778f] outline-none focus:border-[#7ca9a7] focus:ring-[3px] focus:ring-[#edf6f5]" id="deal" name="deal" aria-label="Deal"><option value="">Deal</option></select>
        </label>
        <label className="min-w-0">
          <span className="sr-only">Group</span>
          <select className="h-[42px] w-full min-w-0 rounded-[7px] border border-[#dde2e9] bg-white px-3 font-sans text-[13.26px] font-medium text-[#68778f] outline-none focus:border-[#7ca9a7] focus:ring-[3px] focus:ring-[#edf6f5]" id="group" name="group" aria-label="Group"><option value="">Group</option></select>
        </label>
        <label className="min-w-0">
          <span className="sr-only">Class</span>
          <select className="h-[42px] w-full min-w-0 rounded-[7px] border border-[#dde2e9] bg-white px-3 font-sans text-[13.26px] font-medium text-[#68778f] outline-none focus:border-[#7ca9a7] focus:ring-[3px] focus:ring-[#edf6f5]" id="tranche" name="tranche" aria-label="Class"><option value="">Class</option></select>
        </label>
      </div>
    </section>
  );
}
