import { Dispatch, SetStateAction, useId } from 'react'
import { Slider } from '@/components/ui/slider'

type Props = {
	imgSrc?: string,
	level: number,
	setLevel: Dispatch<SetStateAction<number>>
}

const HeroLevelSlider = ({imgSrc, level, setLevel}: Props) => {
  const labelId = useId()

  return (
    <div className="w-full h-auto bg-card flex items-center p-4 rounded">
      <div className="rounded-full">
        <img src={imgSrc} className="w-auto h-auto object-fill" />
      </div>
      <div className="flex-grow mx-4">
        <Slider
          min={1}
          max={30}
          step={1}
          value={[level]}
          aria-labelledby={labelId}
          onValueChange={(value) =>
            setLevel(typeof value === 'number' ? value : value[0])
          }
        />
      </div>
      <span id={labelId} className="text-xs mt-1 whitespace-nowrap">Level {level}</span>
    </div>
  );
}

export default HeroLevelSlider