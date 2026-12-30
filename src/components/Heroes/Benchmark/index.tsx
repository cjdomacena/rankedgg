import { ImLab } from "react-icons/im";
import HeroAreaBenchmark from "../../Charts/HeroAreaBenchmark";
import Divider from "../../Utilility/Divider";

type Props = {
  result?: Record<string, { percentile: number; value: number }[]>;
};

const Benchmark = ({ result }: Props) => {
  const benchmarkKeys = [
    {
      key: "gold_per_min",
      title: "Gold farmed per min.",
      color: "#f1c21b",
      tooltipTitle: "Gold farmed",
    },
    {
      key: "xp_per_min",
      title: "XP gained per min.",
      color: "#00539a",
      tooltipTitle: "XP gained",
    },
    {
      key: "kills_per_min",
      title: "Kills per min.",
      color: "#fa4d56",
      tooltipTitle: "Kills",
    },
    {
      key: "hero_damage_per_min",
      title: "Hero Damage per min.",
      color: "#8a3ffc",
      tooltipTitle: "Hero damage",
    },
    {
      key: "last_hits_per_min",
      title: "Last hits at 10 mins.",
      color: "#007d79",
      tooltipTitle: "Last hits",
    },
  ];

  return (
    <div>
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 id="hero-benchmarks" className="flex items-center gap-1 whitespace-nowrap text-lg font-semibold">
            <ImLab className="w-5 h-5" />
            Benchmarks
          </h2>
          <Divider className="ml-2" />
        </div>
      </div>
      <div className="mt-3">
        {result ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {benchmarkKeys.map((b) => (
              <HeroAreaBenchmark
                data={result[b.key]}
                title={b.title}
                color={b.color}
                tooltipTitle={b.tooltipTitle}
                key={b.key}
              />
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground text-xs">
            No Data available.
          </p>
        )}
      </div>
    </div>
  );
};

export default Benchmark;
