import { formatBDTNumber } from "./mockDashboardData";

interface BdtAmountProps {
  amount: number;
  compact?: boolean;
}

export const BdtSymbol = () => (
  <span className="font-hind-siliguri">৳</span>
);

const BdtAmount = ({ amount, compact = false }: BdtAmountProps) => {
  return (
    <>
      <BdtSymbol />
      {formatBDTNumber(amount, compact)}
    </>
  );
};

export default BdtAmount;
