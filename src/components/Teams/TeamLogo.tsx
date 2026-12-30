import { useState } from "react";

type Props = { name: string; src?: string | null; className?: string };

const TeamLogo = ({ name, src, className = "" }: Props) => {
  const [failed, setFailed] = useState<string>();
  const initial = Array.from(name.trim())[0]?.toUpperCase() || "?";

  return (
    <span className={`grid place-items-center overflow-hidden bg-muted text-foreground ${className}`}>
      {src && failed !== src ? (
        <img
          src={src}
          alt={`${name} logo`}
          loading="lazy"
          className="size-full object-contain"
          onError={() => setFailed(src)}
        />
      ) : (
        <span aria-label={name} className="text-xs font-bold">{initial}</span>
      )}
    </span>
  );
};

export default TeamLogo;
