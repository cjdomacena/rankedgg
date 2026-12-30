export const formatCost = (cost: number) =>
  cost > 0 ? cost.toLocaleString("en-US") : "Free";

const Cost = ({ cost }: { cost: number }) => (
  <span className="font-semibold text-amber-400 tabular-nums">
    {formatCost(cost)}
    {cost > 0 ? <span className="sr-only"> gold</span> : null}
  </span>
);

export default Cost;
