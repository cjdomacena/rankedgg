import { getImageUrl } from "../../../utils";
import { useInitialHeroes } from "../../api";

type Props = {
  props: {
    name: string;
    title: string;
    isRadiant: boolean;
    heroId: number;
    value: number;
  } | null;
};

const Benchmark = ({ props }: Props) => {
  useInitialHeroes(); // rerender once hero icons are known
  if (props) {
    return (
      <div className="container mx-auto ">
        <div
          className={`grid p-4 place-items-center shadow-2xl bg-card text-card-foreground rounded-xl w-full ring-1 ring-foreground/10`}
        >
          {props.value ? (
            <div className="text-center text-2xs min-h-[100px]">
              <img
                src={getImageUrl(props.heroId, "")}
                className={`w-9 h-9 ${
                  props.isRadiant ? "custom-shadow-radiant" : "custom-shadow"
                } mx-auto mb-2 -z-10`}
              />
              <h2 className="font-bold leading-0 text-base text-foreground">
                {props.name ?? (
                  <span className="text-xs font-normal text-muted-foreground">
                    Name not available
                  </span>
                )}
              </h2>
              <p>{props.title}</p>
              <p className="text-foreground font-bold text-sm">
                {props.value ?? "NA"}
              </p>
            </div>
          ) : (
            <div className="text-center text-2xs min-h-[100px] grid place-items-center">
              <div className="flex flex-col justify-center">
                <span>{props.title}</span>
                <span className="text-xs font-normal text-muted-foreground">
                  Data not available
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
  return (
    <div className="container mx-auto my-12">
      <div
        className={`grid p-4 place-items-center shadow-lg w-full bg-card text-card-foreground rounded-xl gap-1 h-auto ring-1 ring-foreground/10`}
      >
        <h4 className="text-xs">Data not available.</h4>
      </div>
    </div>
  );
};

export default Benchmark;
