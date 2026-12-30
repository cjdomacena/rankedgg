import { getAverages, type TRecentPlayerMatch } from "../../../utils/player";
import { Card, CardContent } from "@/components/ui/card";
import { formatNumber } from "./data";

const Averages = ({ matches }: { matches: TRecentPlayerMatch[] }) => {
  const averages = getAverages(matches);
  const stats = [
    {
      label: "KDA",
      value: averages.kda.toFixed(2),
      detail: [averages.kills, averages.deaths, averages.assists]
        .map((value) => value.toFixed(1))
        .join(" / "),
    },
    { label: "GPM", value: formatNumber(averages.gpm) },
    { label: "XPM", value: formatNumber(averages.xpm) },
    { label: "Last hits", value: formatNumber(averages.lastHits) },
    { label: "Hero damage", value: formatNumber(averages.heroDamage) },
  ];

  return (
    <section aria-labelledby="averages" className="space-y-2">
      <h2 id="averages" className="text-sm text-muted-foreground">
        Averages, last {averages.matches} matches
      </h2>
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {stats.map(({ label, value, detail }) => (
          <Card
            key={label}
            size="sm"
            className="first:col-span-2 sm:first:col-span-1"
          >
            <CardContent>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="text-2xl font-bold tabular-nums">{value}</dd>
              {detail && (
                <dd className="text-xs text-muted-foreground tabular-nums">
                  {detail}
                </dd>
              )}
            </CardContent>
          </Card>
        ))}
      </dl>
    </section>
  );
};

export default Averages;
