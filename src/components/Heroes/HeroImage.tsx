import { Link } from "react-router";
import { getImageUrl } from "../../../utils";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type Props = {
  src: string | null,
  isSearched?: boolean,
  className?: string
  heroName?:string
  id?: string | number
}

const HeroImage: React.FC<Props> = ({ src, isSearched = false, className, heroName, id }) => {
  const wrapperClassName = `relative block w-full hover:scale-125 border border-border transition-transform rounded ${className} hover:z-20`;

  if (src === null) {
    return (
      <div className={wrapperClassName}>
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={<Link to={`/heroes/${id}`} className={wrapperClassName} />}
      >
        <img
          src={getImageUrl(null, src)}
          alt={heroName}
          className="w-full h-auto rounded-sm cursor-pointer transition-opacity"
          loading="eager"
        />
      </TooltipTrigger>
      <TooltipContent className="capitalize">{heroName}</TooltipContent>
    </Tooltip>
  );
};

export default HeroImage;