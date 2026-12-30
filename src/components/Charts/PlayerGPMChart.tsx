import { FaClock } from "react-icons/fa";
import {
  ResponsiveContainer,
  XAxis,
  Tooltip,
  CartesianGrid,
  Line,
  LineChart,
} from "recharts";
import { getHeroLevel, getImageUrl } from "../../../utils";
import { PLAYER_COLORS } from "../../../utils/constants";
import { ImageExists } from "../../../utils/hooks";
import { useInitialHeroes } from "../../api";
import CustomChartToolip from "./../Utilility/CustomChartTooltip";
type Props = {
  match: any;
  type?: string;
};

const PlayerGPMChart = ({ match, type }: Props) => {
  const { data: heroes } = useInitialHeroes();
  const t = getHeroLevel;

  const playerAdvantage = (type: string) => {
    const data: any = [];
    const keys: any = [];
    if (match.players[0] && match.players && match.players[0][type]) {
      match.players[0][type].forEach((_: any, index: number) => {
        const obj: Record<string, string | number> = { time: `${index}:00` };
        match.players.map((player: any) => {
          const hero = player.hero_id;
          obj[hero] = player[type][index];
        });
        data.push(obj);
      });
      match.players.map((p: any) => {
        keys.push(Number(p.hero_id));
      });
    }
    return { data };
  };
  const img = getImageUrl;
  const { data } = playerAdvantage(type === "gold" ? "gold_t" : "xp_t");

  return (
    <>
      <ResponsiveContainer
        width="100%"
        height="100%"
        className="rounded-b bg-card"
      >
        <LineChart
          data={data}
          margin={{ left: 40, top: 20, bottom: 10, right: 20 }}
        >
          {heroes ? (
            <Tooltip
              content={({ label, active, payload }) => {
                if (payload && payload.length > 0 && active) {
                  const sortedData = [...payload].sort(
                    (a, b) => Number(b.value) - Number(a.value)
                  );

                  return (
                    <CustomChartToolip>
                      <div className="rounded ring ring-foreground/10 bg-popover text-popover-foreground">
                        <p className=" p-2 rounded-t flex text-sm justify-center border-b-2 items-center">
                          <FaClock className="w-3 h-3 mr-1" />
                          {label}
                        </p>
                        <ul className="text-sm rounded-b">
                          {sortedData?.map((data, i) => (
                            <li
                              key={`${data.value}-${i}`}
                              className={`text-xs  flex items-center p-2`}
                              style={{
                                color: data.color,
                              }}
                            >
                              <ImageExists
                                src={img(String(data.dataKey ?? ""), "")}
                                alt={""}
                                className=" w-6 h-6 mr-1"
                              />
                              {type === "xp"
                                ? `Lvl ${t(Number(data.value))} : ${Number(
                                    data.value
                                  )} XP`
                                : new Intl.NumberFormat("en-US").format(
                                    Number(data.value)
                                  ) + ""}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </CustomChartToolip>
                  );
                }
              }}
              wrapperStyle={{ zIndex: 100 }}
              offset={20}
            />
          ) : null}
          <CartesianGrid horizontal={false} strokeOpacity={0.2} />
          <XAxis
            tick={{ fontSize: 12, fill: "gray" }}
            tickLine={false}
            orientation="bottom"
            dataKey={"time"}
          />
          {match.players.map((player: any, i: number) => {
            const playerColor = PLAYER_COLORS[player.player_slot as keyof typeof PLAYER_COLORS];
            return (
              <Line
                dot={false}
                dataKey={player.hero_id}
                stroke={playerColor}
                name={player.player_slot + ""}
                strokeWidth={2}
                key={`Line-${i}-${player.account_id}`}
              />
            );
          })}
        </LineChart>
      </ResponsiveContainer>
    </>
  );
};

export default PlayerGPMChart;
