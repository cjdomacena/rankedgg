import type { ReactNode } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

const Section = ({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children: ReactNode;
}) => (
  <Card className="min-w-0">
    <CardHeader className="flex flex-wrap items-baseline justify-between gap-x-3">
      <h2 className="text-base font-semibold tracking-wide">{title}</h2>
      {note && <p className="text-xs text-muted-foreground">{note}</p>}
    </CardHeader>
    <CardContent>{children}</CardContent>
  </Card>
);

export default Section;
