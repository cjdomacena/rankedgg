import {
  ATTRIBUTE_LEVELS,
  GAME_MODES,
  HERO_ICONS,
  XP_LEVEL,
} from "./constants";
import {
  Attributes,
  BenchMarkType,
  TAghsShard,
  TAllAbilities,
  THero,
  TTeam,
  TTeamMatches,
} from "./../src/types/index";

export const formatHeroName = (name: string): string => {
  return name.split("-").join(" ").toLowerCase();
};

export const sortHeroesBy = () => {};

const IMAGE_BASE_URL = (
  import.meta.env.VITE_IMAGE_CDN || "https://cdn.cloudflare.steamstatic.com"
).replace(/\/+$/, "");

export const getCdnUrl = (path: string) =>
  `${IMAGE_BASE_URL}/${path.replace(/^\/+/, "")}`;

// filled by the heroes query, so components using a hero id must subscribe to useInitialHeroes
const heroIcons = new Map<string, string>();

export const setHeroIcons = (heroes: Record<string, THero>) => {
  Object.values(heroes).forEach((hero) =>
    heroIcons.set(String(hero.id), hero.icon)
  );
};

// undefined (no src attribute) until the path is known
export const getImageUrl = (
  heroIndex: number | null | string,
  src: string = ""
) => {
  const path = heroIndex ? heroIcons.get(String(heroIndex)) : src;
  return path ? getCdnUrl(path) : undefined;
};

export const getAbilityImage = (type: string) => {
  return getCdnUrl(
    `apps/dota2/images/dota_react/icons/hero_${type.toLowerCase()}.png`
  );
};

export const getPlayerImage = (id: number | string) => {
  return getCdnUrl(`apps/dota2/images/players/${id}.png`);
};

export const getHeroAbilityImage = (src: string) => {
  return getCdnUrl(src);
};

export const formatDuration = (duration: number) => {
  if (!Number.isNaN(duration) && Number.isFinite(duration)) {
    const minutes = Math.floor(duration / 60);
    const seconds = Math.floor(duration % 60);
    if (String(seconds).length < 2) {
      return `${minutes}:0${seconds}`;
    }
    return `${minutes}:${seconds}`;
  }
  return null;
};

export const formatStartTime = (startTime: number, duration: number) => {
  // THANK YOU!! https://stackoverflow.com/questions/13903897/javascript-return-number-of-days-hours-minutes-seconds-between-two-dates

  const startDate = new Date(startTime * 1000 + duration);
  const today = new Date();
  let delta = Math.abs(today.valueOf() - startDate.valueOf()) / 1000;
  const result = { days: 0, hours: 0, minutes: 0 };
  // calculate (and subtract) whole days
  const days = Math.floor(delta / 86400);
  result["days"] = days;
  delta -= days * 86400;

  // calculate (and subtract) whole hours
  const hours = Math.floor(delta / 3600) % 24;
  result["hours"] = hours;
  delta -= hours * 3600;

  // calculate (and subtract) whole minutes
  const minutes = Math.floor(delta / 60) % 60;
  result["minutes"] = minutes;
  delta -= minutes * 60;

  if (result["days"] > 0) {
    if (result["days"] > 27) {
      return new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(
        startDate
      );
    }
    return result["days"] > 1
      ? `${result["days"]} days ago`
      : `${result["days"]} day ago`;
  } else if (result["hours"] > 0) {
    return result["hours"] > 1
      ? `${result["hours"]} hours ago`
      : `${result["hours"]} hour ago`;
  } else if (result["minutes"] > 0) {
    return result["minutes"] > 1
      ? `${result["minutes"]} minutes ago`
      : `${result["minutes"]} minute ago`;
  } else {
    return new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(
      startDate
    );
  }
};

// base_attack_time is the hero's base attack speed (usually 100);
// attack_rate is the seconds per attack at 100 attack speed
export const calculateAttackSpeedInSec = (
  attack_rate: number,
  base_agi: number,
  base_attack_time: number
) => {
  const attackSpeed = (attack_rate * 100) / (base_attack_time + base_agi);
  return Math.round((attackSpeed + Number.EPSILON) * 100) / 100;
};

export const calculateRegen = (base_str: number) => {
  const MULTIPLIER = 0.1;
  return MULTIPLIER * base_str;
};

export const calculateAttackSpeed = (
  base_attack_time: number,
  base_agi: number
) => {
  return Math.round(base_attack_time + base_agi);
};

export const calculateMinMaxDamage = (
  base_agi: number,
  base_int: number,
  base_str: number,
  base_attack_min: number,
  base_attack_max: number,
  primary_attr: string,
  level: number,
  gain: number = 1
) => {
  const addedLevels = ATTRIBUTE_LEVELS[level] ?? 0;
  const gained = (level - 1) * gain;

  let attribute = 0;
  switch (primary_attr) {
    case "agi":
      attribute = base_agi + gained + addedLevels;
      break;
    case "int":
      attribute = base_int + gained + addedLevels;
      break;
    case "str":
      attribute = base_str + gained + addedLevels;
      break;
    case "all":
      // gain is the sum of all three gains, and each attribute gets the bonus
      attribute =
        0.45 * (base_str + base_agi + base_int + gained + 3 * addedLevels);
      break;
  }

  // epsilon keeps float error from flooring a whole number down
  return {
    min: Math.floor(base_attack_min + attribute + 1e-9),
    max: Math.floor(base_attack_max + attribute + 1e-9),
  };
};

export const calculateArmor = (
  base_armor: number,
  base_agi: number,
  agi_gain: number,
  rangeSlider: number
) => {
  const addedLevels = ATTRIBUTE_LEVELS[rangeSlider] ?? 0;
  const agi = base_agi + (rangeSlider - 1) * agi_gain + addedLevels;

  return (base_armor + agi / 6).toFixed(1);
};

export const calculateAttributeLevel = (
  base: number,
  level: number,
  gain: number
) => {
  const addedLevels = ATTRIBUTE_LEVELS[level] ?? 0;
  return Math.round(base + (level - 1) * gain + addedLevels);
};

export const calculateHealth = (
  base_health: number,
  base_str: number,
  str_gain: number,
  level: number,
  type: string
) => {
  const addedLevels = ATTRIBUTE_LEVELS[level] ?? 0;
  const str = base_str + (level - 1) * str_gain + addedLevels;
  return Math.round(base_health + 20 * str);
};

export const calculateMana = (
  base_mana: number,
  base_int: number,
  int_gain: number,
  level: number,
  type: string
) => {
  const addedLevels = ATTRIBUTE_LEVELS[level] ?? 0;
  const int = base_int + (level - 1) * int_gain + addedLevels;
  return Math.round(base_mana + 12 * int);
};

export const getPrimaryGain = (
  primary_attr: keyof typeof Attributes | string,
  agi_gain: number,
  str_gain: number,
  int_gain: number
) => {
  switch (primary_attr) {
    case "agi":
      return agi_gain;
    case "str":
      return str_gain;
    case "int":
      return int_gain;
    case "all":
      return agi_gain + str_gain + int_gain;
    default:
      return 0;
  }
};

export const getAbilityInfo = (
  abilityList: string[],
  allAbilities: TAllAbilities[]
) => {
  const abilities: TAllAbilities[] = [];
  abilityList.map((ability: string) => abilities.push(allAbilities[ability as unknown as number]));
  return abilities;
};

export const getAghsShardDesc = (
  heroId: number,
  aghsShardList: TAghsShard[]
) => {
  const result = aghsShardList.find((desc) => desc.hero_id === heroId);
  return result ?? null;
};

export const getGameModeName = (gameMode: string | number) => {
  const mode = GAME_MODES[gameMode as keyof typeof GAME_MODES];
  return (mode?.name ?? "unknown").split("_").join(" ");
};

export const getHeroLevel = (xp: number) => {
  if (xp === XP_LEVEL[XP_LEVEL.length - 1]) {
    return 30;
  }

  if (xp >= 0 && xp <= XP_LEVEL[XP_LEVEL.length - 1]) {
    const tXP = [...XP_LEVEL];
    tXP.push(xp);

    const sortedXP = tXP.sort((a, b) => a - b);
    return sortedXP.findIndex((e) => e === xp);
  }
  return 0;
};

export const getHighlightedPlayers = (
  players: any,
  type: keyof typeof BenchMarkType,
  title: string
) => {
  const result: {
    heroId: number;
    value: number;
    name: string;
    title: string;
    isRadiant: boolean;
  }[] = [];
  players.map((player: any) => {
    const { hero_id, name, personaname, isRadiant } = player;
    result.push({
      heroId: hero_id,
      value: player[type],
      name: name ?? personaname,
      title: title,
      isRadiant: isRadiant,
    });
  });

  const sortedResult = result.sort(
    (a: any, b: any) => Number(b.value) - Number(a.value)
  );
  return sortedResult[0] ?? null;
};

export const filterTeams = (teams: TTeam[]) => {
  let now = new Date();
  now.setMonth(now.getMonth() - 2);
  const unixTwoMonthsAgo = Math.floor(now.getTime() / 1000);
  const filteredTeams = teams.filter(
    (team: TTeam) => team.last_match_time > unixTwoMonthsAgo
  );
  const sortedTeams = filteredTeams.sort((a, b) => b.rating - a.rating);
  if (sortedTeams.length > 100) {
    return sortedTeams.slice(0, 100);
  } else {
    return sortedTeams;
  }
};

export const filterTeamMatches = (
  matches: TTeamMatches[],
  interval: number = 2
) => {
  let now = new Date();
  now.setMonth(now.getMonth() - interval);
  const unixThreeMonthsAgo = Math.floor(now.getTime() / 1000);
  const filteredMatches = matches.filter(
    (match: any) => match.start_time > unixThreeMonthsAgo
  );
  return filteredMatches;
};

export const hasProperty = (obj: Object, property: string) => {
  if (obj && obj.hasOwnProperty.call(obj, property)) {
    return true;
  }
  return false;
};

