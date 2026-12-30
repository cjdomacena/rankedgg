import { Link } from "react-router";
import { getCdnUrl } from "../../../utils";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import HeroTooltip, { getHeroTooltipData, type HeroTooltipData, type HeroTooltipDetail } from "./HeroTooltip";
type Props = {
  heroIndex: number | string;
  isLoading?: boolean;
  className?: string;
  isRadiant?: boolean;
  /** server rendered pages pass this so no hero list is fetched in the browser */
  info?: HeroTooltipData;
  link?: boolean;
  details?: HeroTooltipDetail[];
  focusable?: boolean;
};
const HeroIcon = ({
  heroIndex,
  isLoading,
  className,
  isRadiant,
  info,
  link = false,
  details,
  focusable = true,
}: Props) => {
  const stored = getHeroTooltipData(heroIndex, info);
  if (isLoading) {
    return <Skeleton className="w-8 h-8 rounded-full" />;
  }
  const hero = stored;
  if (hero) {
    const image = hero.icon || hero.img;
    return (
      <HeroTooltip heroId={heroIndex} hero={hero} link={link} details={details} trigger={link ? <Link to={`/heroes/${heroIndex}`} aria-label={hero.name} className={cn("inline-flex size-8 shrink-0 items-center justify-center rounded-full p-1 outline-none focus-visible:ring-2 focus-visible:ring-ring", className)} /> : <span tabIndex={focusable ? 0 : undefined} aria-label={hero.name} className={cn("inline-flex size-8 shrink-0 items-center justify-center rounded-full p-1 outline-none focus-visible:ring-2 focus-visible:ring-ring", className)} />}>
        {image ? <img src={getCdnUrl(image)} alt="" loading="lazy" className={cn("size-full object-contain", isRadiant === undefined ? undefined : isRadiant ? "custom-shadow-radiant" : "custom-shadow")} /> : <span aria-hidden="true">?</span>}
      </HeroTooltip>
    );
  } else {
    return <></>;
  }
};

export default HeroIcon;

