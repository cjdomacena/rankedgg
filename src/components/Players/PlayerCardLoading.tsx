import { IoIosPerson } from "react-icons/io";
import { Progress } from "@/components/ui/progress";

const PlayerCardLoading = () => {
  return (
    <div className="bg-card text-card-foreground ring-1 ring-foreground/10 p-4 space-y-2 rounded-xl shadow flex items-center gap-4">
      <IoIosPerson className="w-16 h-16 text-muted-foreground rounded-full ring-2 p-1 ring-border" />
      <div className="flex-grow">
        <h1 className="text-2xs text-muted-foreground">Loading...</h1>

        <div className="w-full">
          <div className="flex justify-between mb-1 text-xs text-muted-foreground">
            <span>0 Wins</span>
            <span>0 games</span>
          </div>
          <Progress aria-label="Loading" value={null} />
        </div>
      </div>
    </div>
  );
};

export default PlayerCardLoading;
