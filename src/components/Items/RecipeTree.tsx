import { Link } from "react-router";
import type { Item } from "../../../utils/items";
import Cost from "./Cost";
import ItemIcon, { RECIPE_IMG } from "./ItemIcon";

type Props = {
  item: Item;
  items: Map<string, Item>;
  search: (key: string) => string;
};

const ROW = "flex items-center gap-2 rounded-md p-1";
const LINK = `${ROW} outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50`;

const ItemLink = ({ item, search }: { item: Item } & Pick<Props, "search">) => (
  <Link to={{ search: search(item.key) }} replace preventScrollReset className={LINK}>
    <ItemIcon img={item.img} className="w-10 shrink-0" />
    <span className="min-w-0 flex-1 wrap-break-word">{item.name}</span>
    <Cost cost={item.cost} />
  </Link>
);

const Components = ({ item, items, search }: Props) => (
  <ul className="ml-3 border-l pl-2">
    {item.components.map((key, index) => {
      const component = items.get(key)!;
      return (
        <li key={`${key}-${index}`}>
          <ItemLink item={component} search={search} />
          {component.components.length > 0 ? (
            <Components item={component} items={items} search={search} />
          ) : null}
        </li>
      );
    })}
    {item.recipeCost > 0 ? (
      <li className={ROW}>
        <ItemIcon img={RECIPE_IMG} className="w-10 shrink-0" />
        <span className="flex-1 text-muted-foreground">Recipe</span>
        <Cost cost={item.recipeCost} />
      </li>
    ) : null}
  </ul>
);

const RecipeTree = ({ item, items, search }: Props) => (
  <>
    {item.components.length > 0 ? (
      <section className="space-y-1">
        <h3 className="font-bold">Builds from</h3>
        <Components item={item} items={items} search={search} />
      </section>
    ) : null}
    {item.buildsInto.length > 0 ? (
      <section className="space-y-1">
        <h3 className="font-bold">Builds into</h3>
        <ul>
          {item.buildsInto.map((key) => (
            <li key={key}>
              <ItemLink item={items.get(key)!} search={search} />
            </li>
          ))}
        </ul>
      </section>
    ) : null}
  </>
);

export default RecipeTree;
