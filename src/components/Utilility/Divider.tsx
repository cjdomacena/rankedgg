import type { ReactNode } from "react";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

type Props = {
  children?: ReactNode;
  className?: string;
};

const Divider = ({ children, className }: Props) => {
  return (
    <div className={cn("flex w-full items-center gap-4 my-4", className)}>
      <Separator className="flex-1" />
      {children ? (
        <>
          <span className="text-sm text-muted-foreground">{children}</span>
          <Separator className="flex-1" />
        </>
      ) : null}
    </div>
  );
};

export default Divider;
