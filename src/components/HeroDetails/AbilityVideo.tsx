import { useEffect, useState } from "react";
import { getCdnUrl } from "../../../utils";

type Props = {
  heroName: string;
  abilityKey: string;
  title: string;
};

const AbilityVideo = ({ heroName, abilityKey, title }: Props) => {
  const [missing, setMissing] = useState<string | null>(null);
  const folder = heroName.replace("npc_dota_hero_", "");
  const base = getCdnUrl(`apps/dota2/videos/dota_react/abilities/${folder}/${abilityKey}`);

  useEffect(() => {
    const poster = new Image();
    poster.onerror = () => setMissing(base);
    poster.src = `${base}.jpg`;
    return () => { poster.onerror = null; };
  }, [base]);

  if (missing === base) return null;

  return (
    <video
      aria-label={`${title} demonstration`}
      poster={`${base}.jpg`}
      preload="auto"
      autoPlay
      loop
      muted
      playsInline
      tabIndex={-1}
      className="aspect-video w-full max-w-2xl rounded-xl bg-muted object-cover"
      onError={() => setMissing(base)}
    >
      <source src={`${base}.webm`} type="video/webm" />
      <source src={`${base}.mp4`} type="video/mp4" onError={() => setMissing(base)} />
    </video>
  );
};

export default AbilityVideo;
