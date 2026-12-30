import { cn } from "cn";
import { getCdnUrl } from "../../../utils";

// the recipe scroll has no item entry of its own in the shaped data
export const RECIPE_IMG = "apps/dota2/images/dota_react/items/recipe.png";

const ItemIcon = ({ img, className }: { img: string; className?: string }) => (
  <img
    src={getCdnUrl(img)}
    alt=""
    width={88}
    height={64}
    loading="lazy"
    className={cn("aspect-[11/8] h-auto rounded-md bg-muted object-cover", className)}
  />
);

export default ItemIcon;
