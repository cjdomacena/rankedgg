import type { JSX } from "react";

type Props = {
  active?: boolean;
  payload?: readonly {
    value?: any;
  }[];
  label?: string | number;
  children?: JSX.Element | JSX.Element[] | null;
  icon?: JSX.Element;
};

const CustomChartToolip = ({ active, payload, label, children, icon }: Props) => {
  if (active && payload && payload.length && !children) {
    
      return (
        <div className="rounded-lg bg-popover p-2 text-xs text-popover-foreground shadow-md ring-1 ring-foreground/10 tracking-widest">
          <p>{label}</p>
          <div className="flex items-center space-x-1">
            {icon}
            {`${payload[0].value < 0 ? "Dire" : "Radiant"}: `}
            <p>+{Math.abs(payload[0].value)}</p>
          </div>
        </div>
      );
  }
  return <>{children}</>;
};

export default CustomChartToolip;
