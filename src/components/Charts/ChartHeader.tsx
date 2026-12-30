import React, { Dispatch, SetStateAction } from "react";
import { FaCoins } from "react-icons/fa";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

type Props = {
  title: string;
  toggle: boolean;
  setToggle: Dispatch<SetStateAction<boolean>>;
};

const ChartHeader = ({ title, toggle, setToggle }: Props) => {
  return (
    <div className="bg-muted flex items-center justify-center px-6 py-2 rounded-t">
      <h2 className="text-foreground font-semibold text-sm  flex items-center gap-2">
        {title === "Gold" ? (
          <FaCoins className="text-[#f4d54b] w-4 h-4 mr-1" />
        ) : (
          <div className="border h-6 w-6 rounded-full text-2xs grid place-items-center">
            <p className="ml-0.5">{title}</p>
          </div>
        )}

        {toggle ? "Team" : "Players"}
      </h2>
      <div className="ml-auto p-4">
        <ToggleGroup
          variant="outline"
          size="sm"
          spacing={0}
          aria-label={`${title} chart view`}
          value={[toggle ? "team" : "players"]}
          onValueChange={(value) => {
            // pressing the active item yields an empty array; keep the selection
            if (value.length > 0) setToggle(value[0] === "team");
          }}>
          <ToggleGroupItem value="team" className="text-xs data-pressed:bg-primary data-pressed:text-primary-foreground">
            Team
          </ToggleGroupItem>
          <ToggleGroupItem value="players" className="text-xs data-pressed:bg-primary data-pressed:text-primary-foreground">
            Players
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>
  );
};

export default ChartHeader;
