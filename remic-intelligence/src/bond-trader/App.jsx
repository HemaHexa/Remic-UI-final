import { useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Header from './components/Header.jsx';
import Cashflow from './pages/Cashflow.jsx';
import Waterfall from './pages/Waterfall.jsx';
import Prepayment from './pages/Prepayment.jsx';

const pages = { cashflow: Cashflow, waterfall: Waterfall, prepayment: Prepayment };
export default function App() {
  const [activePage, setActivePage] = useState('cashflow');
  const Page = pages[activePage];
  return <div className="bond-trader min-h-screen w-full bg-cream font-sans text-ink">
    <Sidebar activePage={activePage} onNavigate={setActivePage} />
    <main className="ml-[276px] min-h-screen w-[calc(100%-276px)] bg-cream max-[1100px]:ml-[228px] max-[1100px]:w-[calc(100%-228px)] max-[760px]:ml-0 max-[760px]:w-full">
      <Header page={activePage} />
      <div className="hidden mx-auto mt-[22px] min-h-12 w-[calc(100%-68px)] max-w-[1440px] items-center gap-3 rounded-[9px] border border-[#f4d0d0] bg-[#fdf0f0] px-4 py-[10px] text-[13px] text-[#a32121] max-[760px]:mt-[14px] max-[760px]:w-[calc(100%-28px)]" id="apiErrorBanner" role="alert" hidden>
        <span className="grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border-2 border-current text-xs font-bold" aria-hidden="true">!</span>
        <span className="flex-1">Unable to connect to the API. Check the network or API availability window (8:00 AM–7:30 PM).</span>
        <button className="border-0 bg-transparent text-[22px] leading-none text-inherit" type="button" aria-label="Dismiss API error" onClick={(event) => {
          event.currentTarget.parentElement.hidden = true;
          event.currentTarget.parentElement.classList.add('hidden');
        }}>×</button>
      </div>
      <Page />
    </main>
    <div className="fixed bottom-5 right-5 z-20 hidden rounded-lg bg-ink px-4 py-3 text-xs text-white" id="toast" role="status" aria-live="polite" />
  </div>;
}
