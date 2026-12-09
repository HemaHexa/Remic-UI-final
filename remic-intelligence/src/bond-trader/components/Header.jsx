const headings = {
  cashflow: ['Cashflow', 'Cashflow formulas'],
  waterfall: ['Waterfall', 'Waterfall formulas'],
  prepayment: ['Prepayment', 'Prepayment formulas'],
};
export default function Header({ page }) {
  const [eyebrow, title] = headings[page];
  return <header className="sticky top-0 z-[5] flex h-[72px] w-full items-center justify-between border-b border-line bg-white px-[34px] max-[760px]:h-[68px] max-[760px]:px-[18px]">
    <div>
      <p className="mb-[5px] text-[10.2px] font-bold uppercase tracking-[.09em] text-[#969dab]">{eyebrow}</p>
      <h1 className="m-0 font-heading text-[21.42px] font-bold text-navy">{title}</h1>
    </div>
    <button className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-full border border-line bg-white text-navy" type="button" aria-label="Notifications">♢</button>
  </header>;
}
