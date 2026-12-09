// The legacy calculator engine creates the formula-specific input controls here.
// This component keeps the input area as a reusable part of the React page layout.
export default function InputFields({ children }) { return <div className="grid grid-cols-2 gap-4 max-[760px]:grid-cols-1">{children}</div>; }
