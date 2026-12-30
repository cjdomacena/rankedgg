import React from "react";
import { getImageUrl } from "../../../utils";
import { useInitialHeroes } from "../../api";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
type Props = {
  heroIndex: number | string;
  isLoading?: boolean;
  className?: string;
  isRadiant: boolean;
  /** server rendered pages pass this so no hero list is fetched in the browser */
  info?: { localized_name?: string; icon: string };
};
const HeroIcon = ({
  heroIndex,
  isLoading,
  className,
  isRadiant,
  info,
}: Props) => {
  const { data: heroes, isPending } = useInitialHeroes(!info);
  if (isLoading || (!info && isPending)) {
    return <Skeleton className="w-8 h-8 rounded-full" />;
  }
  const hero = info ?? heroes?.[heroIndex];
  if (hero) {
    return (
      <Tooltip>
        <TooltipTrigger
          render={<div className={cn("w-8 h-8 rounded-full p-1", className)} />}
        >
          <img
            src={getImageUrl(null, hero.icon)}
            alt={hero.localized_name}
            loading="lazy"
            className={`${
              !isRadiant ? "custom-shadow" : "custom-shadow-radiant"
            }`}
          />
        </TooltipTrigger>
        <TooltipContent>{hero.localized_name}</TooltipContent>
      </Tooltip>
    );
  } else {
    return <></>;
  }
};

export default HeroIcon;

