import { Link } from "react-router";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
type Props = {
  imgSrc?: string;
  name: string;
  roles: string[];
  heroId: number | string;
};

const HeroHeader = ({ imgSrc, name, roles, heroId }: Props) => {
  return (
    <div className="text-lg flex items-center mb-4 w-fit gap-4 flex-wrap justify-center">
      <img src={imgSrc} className="w-auto h-auto object-fill rounded shadow" />
      <div className="space-y-4 flex flex-col 2xl:items-start xl:items-start lg:items-start md:items-start items-center">
        <h4 className="w-fit text-foreground font-semibold tracking-wide text-2xl">
          {name}
        </h4>
        <div className="flex gap-2 flex-wrap justify-center">
          {roles.map((role) => (
            <Badge key={`role-${role}`} variant="secondary">
              {role}
            </Badge>
          ))}
        </div>

        <Link
          className={buttonVariants({
            variant: "secondary",
            className: "h-11 px-3 ring-2 ring-border",
          })}
          to={`/heroes/${heroId}/breakdown`}
        >
          Hero Benchmarks
        </Link>
      </div>
    </div>
  );
};

export default HeroHeader;
