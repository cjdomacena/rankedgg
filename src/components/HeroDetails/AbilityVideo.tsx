import {
  NeutralVideoSkin,
  Video,
  VideoPlayer,
} from "@videojs/react/video";
import "@videojs/react/video/neutral-skin.css";
import { useEffect, useState, type CSSProperties } from "react";
import { getCdnUrl } from "../../../utils";

type Props = {
  heroName: string;
  abilityKey: string;
  title: string;
};

/** Valve's demo clip. Nothing but the poster loads until the viewer presses play. */
const AbilityVideo = ({ heroName, abilityKey, title }: Props) => {
  // not every ability has a clip
  const [missing, setMissing] = useState(false);

  const folder = heroName.replace("npc_dota_hero_", "");
  const base = getCdnUrl(
    `apps/dota2/videos/dota_react/abilities/${folder}/${abilityKey}`
  );

  useEffect(() => {
    const poster = new Image();
    poster.onerror = () => setMissing(true);
    poster.src = `${base}.jpg`;
    return () => {
      poster.onerror = null;
    };
  }, [base]);

  if (missing) return null;

  return (
    <VideoPlayer poster={`${base}.jpg`} title={`${title} demonstration`}>
      <NeutralVideoSkin
        className="w-full max-w-2xl"
        style={{ aspectRatio: "16 / 9", "--media-border-radius": "0.75rem" } as CSSProperties}
      >
        <Video preload="none" loop muted playsInline>
          <source src={`${base}.webm`} type="video/webm" />
          {/* the last source failing means none could be played */}
          <source
            src={`${base}.mp4`}
            type="video/mp4"
            onError={() => setMissing(true)}
          />
        </Video>
      </NeutralVideoSkin>
    </VideoPlayer>
  );
};

export default AbilityVideo;
