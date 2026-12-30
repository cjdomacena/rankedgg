import type { ReactNode } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

const Section = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <Card className="min-w-0">
    <CardHeader>
      <h2 className="text-base font-semibold tracking-wide">{title}</h2>
    </CardHeader>
    <CardContent>{children}</CardContent>
  </Card>
);

export default Section;
