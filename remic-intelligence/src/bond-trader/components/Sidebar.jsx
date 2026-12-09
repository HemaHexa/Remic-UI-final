const items = [
  { id: 'cashflow', icon: 'calculator', label: 'Cashflow' },
  { id: 'waterfall', icon: 'tree', label: 'Waterfall' },
  { id: 'prepayment', icon: 'trend', label: 'Prepayment' },
];

function NavigationIcon({ name }) {
  const paths = {
    calculator: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 7h8M8 11h2m4 0h2m-8 4h2m4 0h2m-8 4h2m4 0h2" /></>,
    tree: <><rect x="3" y="4" width="7" height="6" rx="1" /><rect x="14" y="14" width="7" height="6" rx="1" /><path d="M10 7h3a2 2 0 0 1 2 2v3a2 2 0 0 0 2 2h1" /></>,
    trend: <><path d="m3 17 6-6 4 3 8-8" /><path d="M15 6h6v6" /></>,
  };
  return <svg className="h-[23px] w-[23px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export default function Sidebar({ activePage, onNavigate }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-10 flex w-[276px] flex-col border-r border-line bg-white px-5 pb-5 pt-7 max-[1100px]:w-[228px] max-[760px]:static max-[760px]:h-auto max-[760px]:w-full max-[760px]:px-4 max-[760px]:py-[13px]">
      <div className="flex items-center gap-[11px] border-b border-line px-2 pb-7 max-[760px]:px-[3px] max-[760px]:pb-3">
        <div className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-[10px] bg-navy text-white" aria-hidden="true">
          <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 10h18M5 10v9m4-9v9m6-9v9m4-9v9M3 21h18M12 3 2 8h20L12 3Z" />
          </svg>
        </div>
        <div>
          <strong className="block font-heading text-[17.14px] font-bold text-ink">Bond Trader</strong>
          <span className="mt-0.5 block text-[13.46px] uppercase tracking-[.08em] text-[#8a93a3]">Desk formulas</span>
        </div>
      </div>
      <p className="mb-[9px] mt-[17px] px-[11px] text-[12.24px] font-bold uppercase tracking-[.09em] text-[#969dab] max-[760px]:hidden">Workspace</p>
      <nav className="flex w-full flex-col gap-[5px] max-[760px]:flex-row max-[760px]:overflow-x-auto" aria-label="Main navigation">
        {items.map((item) => (
          <button key={item.id} type="button"
            className={`flex h-11 w-full cursor-pointer items-center gap-[11px] rounded-lg border-0 px-3 text-left text-[15.91px] font-semibold no-underline transition-colors max-[760px]:h-[38px] max-[760px]:w-auto max-[760px]:min-w-max max-[760px]:whitespace-nowrap ${activePage === item.id ? 'bg-[#eef2f7] font-bold text-navy' : 'bg-transparent text-muted hover:bg-[#f6f7f9] hover:text-navy'}`}
            aria-current={activePage === item.id ? 'page' : undefined}
            onClick={() => onNavigate(item.id)}>
            <NavigationIcon name={item.icon} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <a className="mt-5 rounded-lg px-3 py-2 text-sm font-semibold text-navy hover:bg-[#f6f7f9]" href={import.meta.env.BASE_URL}>
        Back to REMIC Workspace
      </a>
      <div className="mt-auto flex items-center gap-2.5 border-t border-line px-2 pb-1 pt-[18px] max-[760px]:hidden">
        <span className="h-[9px] w-[9px] shrink-0 rounded-full bg-[#2bb673] shadow-[0_0_0_4px_#e9f7ef]" aria-hidden="true" />
        <div>
          <strong className="block text-[14.69px] font-semibold text-[#334155]">API workspace</strong>
          <span className="mt-[3px] block text-[13.46px] text-[#94a3b8]">Available 8:00 AM – 7:30 PM</span>
        </div>
      </div>
    </aside>
  );
}
