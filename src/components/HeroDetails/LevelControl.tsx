import { useId } from "react";
import { FaMinus, FaPlus } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { MAX_LEVEL } from "./stats";

type Props = {
  level: number;
  onChange: (level: number) => void;
};

const LevelControl = ({ level, onChange }: Props) => {
  const labelId = useId();

  return (
    <div className="sticky top-14 z-30 flex items-center gap-3 rounded-xl bg-card/95 p-3 shadow-lg ring-1 ring-foreground/10 backdrop-blur sm:gap-4 sm:px-4">
      <span
        id={labelId}
        className="w-16 shrink-0 text-center text-xs text-muted-foreground"
      >
        Level
        <span className="block text-2xl font-bold text-foreground tabular-nums">
          {level}
        </span>
      </span>
      <Button
        variant="secondary"
        size="icon"
        aria-label="Decrease level"
        disabled={level === 1}
        onClick={() => onChange(level - 1)}
      >
        <FaMinus />
      </Button>
      <Slider
        className="min-w-0 flex-1"
        min={1}
        max={MAX_LEVEL}
        step={1}
        value={[level]}
        aria-labelledby={labelId}
        onValueChange={(value) =>
          onChange(typeof value === "number" ? value : value[0])
        }
      />
      <Button
        variant="secondary"
        size="icon"
        aria-label="Increase level"
        disabled={level === MAX_LEVEL}
        onClick={() => onChange(level + 1)}
      >
        <FaPlus />
      </Button>
    </div>
  );
};

export default LevelControl;
