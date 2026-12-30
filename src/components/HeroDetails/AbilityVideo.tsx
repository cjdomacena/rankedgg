import { useEffect, useRef, useState, type Ref } from "react";
import { getCdnUrl } from "../../../utils";

type Props = { heroName: string; abilityKey: string; title: string };

export const getAbilityVideoSources = (base: string) => [
  { src: `${base}.mp4`, type: "video/mp4" },
  { src: `${base}.webm`, type: "video/webm" },
];

export const AbilityVideoPlayer = ({ base, title, videoRef, onReady, onError }: {
  base: string; title: string; videoRef?: Ref<HTMLVideoElement>; onReady?: () => void; onError?: () => void;
}) => <video ref={videoRef} aria-label={`${title} demonstration`} preload="none" autoPlay loop muted playsInline tabIndex={-1} className="absolute inset-0 size-full object-cover" onLoadedData={onReady} onPlaying={onReady} onError={onError}>
  {getAbilityVideoSources(base).map((source, index) => <source key={source.type} {...source} onError={index === 1 ? onError : undefined} />)}
</video>;

const AbilityVideo = ({ heroName, abilityKey, title }: Props) => {
  const [missing, setMissing] = useState<string | null>(null);
  const [ready, setReady] = useState<string | null>(null);
  const [activated, setActivated] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const folder = heroName.replace("npc_dota_hero_", "");
  const base = getCdnUrl(`apps/dota2/videos/dota_react/abilities/${folder}/${abilityKey}`);
  const icon = getCdnUrl(`apps/dota2/images/dota_react/abilities/${abilityKey}.png`);

  useEffect(() => {
    const element = wrapper.current;
    if (!element || missing === base) return;
    if (typeof IntersectionObserver === "undefined") {
      setActivated(base);
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting) setActivated(base);
    }, { rootMargin: "150px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, [base, missing]);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (!visible) element.pause();
    else if (element.paused) element.play().catch((error: unknown) => {
      if (error instanceof Error && !["AbortError", "NotAllowedError"].includes(error.name)) console.warn("Ability video could not resume:", error);
    });
  }, [visible, activated]);

  if (missing === base) return null;

  return (
    <div ref={wrapper} className="relative aspect-video w-full overflow-hidden rounded-xl bg-muted">
      {ready !== base && <div aria-hidden="true" className="absolute inset-0 grid place-items-center"><img src={icon} alt="" loading="lazy" className="size-16 rounded-lg opacity-60" onError={(event) => { event.currentTarget.hidden = true; }} /></div>}
      {activated === base && <AbilityVideoPlayer base={base} title={title} videoRef={video} onReady={() => setReady(base)} onError={() => setMissing(base)} />}
    </div>
  );
};

export default AbilityVideo;
