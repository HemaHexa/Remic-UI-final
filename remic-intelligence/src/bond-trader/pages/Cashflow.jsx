import { useEffect } from 'react';
import DealSelector from '../components/DealSelector.jsx';
import CalculatorTabs from '../components/CalculatorTabs.jsx';
import { initializeCashflowCalculations } from '../calculations/cashflow.js';
export default function Cashflow() {
  useEffect(() => { initializeCashflowCalculations().catch((e) => window.showToast?.(e.message)); }, []);
  return <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 px-[34px] pb-10 pt-4 min-[1500px]:px-7 max-[1100px]:px-[22px] max-[1100px]:pt-6 max-[760px]:px-[14px] max-[760px]:pb-8 max-[760px]:pt-5"><section className="min-w-0">
    <DealSelector page="cashflow" />
    <CalculatorTabs title="Cashflow formulas" page="cashflow" tabsId="cfFormulaTabs" panelId="cfFormulaPanel" outputId="cfFormulaOutput" />
  </section></div>;
}
