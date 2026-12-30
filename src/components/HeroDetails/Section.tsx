import type { ReactNode } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const Section = ({
  title,
  children,
  className,
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) => (
  <Card className={cn("min-w-0", className)}>
    <CardHeader>
      <h2 className="text-base font-semibold tracking-wide">{title}</h2>
    </CardHeader>
    <CardContent>{children}</CardContent>
  </Card>
);

export default Section;
