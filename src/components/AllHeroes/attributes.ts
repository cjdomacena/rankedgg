export const ATTRIBUTE_GROUPS = [
  { attribute: "str", title: "Strength", color: "#ec3d06" },
  { attribute: "agi", title: "Agility", color: "#26e030" },
  { attribute: "int", title: "Intelligence", color: "#00d9ec" },
  { attribute: "all", title: "Universal", color: "#c77dff" },
] as const;

export type TAttribute = (typeof ATTRIBUTE_GROUPS)[number]["attribute"];
