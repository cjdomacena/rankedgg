import type { ReactNode } from "react";
import { FiArrowRight } from "react-icons/fi";
import { Link } from "react-router";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type Props = {
  title: string;
  description: string;
  icon: ReactNode;
  to: string;
  linkLabel: string;
  children: ReactNode;
};

const Widget = ({ title, description, icon, to, linkLabel, children }: Props) => (
  <Card className="min-w-0">
    <CardHeader className="border-b">
      <CardTitle className="flex items-center gap-2 text-lg">
        {icon}
        <h2>{title}</h2>
      </CardTitle>
      <CardDescription>{description}</CardDescription>
      <CardAction>
        {to.startsWith("https://") ? <a href={to} target="_blank" rel="noopener noreferrer" aria-label={linkLabel} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">View all <FiArrowRight /></a> : <Link to={to} aria-label={linkLabel} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">View all <FiArrowRight /></Link>}
      </CardAction>
    </CardHeader>
    <CardContent className="px-2">{children}</CardContent>
  </Card>
);

export const WidgetFallback = ({ children }: { children: ReactNode }) => (
  <p className="px-2 py-10 text-center text-muted-foreground">{children}</p>
);

export default Widget;
