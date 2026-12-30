import rank0 from "../../assets/rank_icon_0.png";
import rank1 from "../../assets/rank_icon_1.png";
import rank2 from "../../assets/rank_icon_2.png";
import rank3 from "../../assets/rank_icon_3.png";
import rank4 from "../../assets/rank_icon_4.png";
import rank5 from "../../assets/rank_icon_5.png";
import rank6 from "../../assets/rank_icon_6.png";
import rank7 from "../../assets/rank_icon_7.png";
import rank8 from "../../assets/rank_icon_8.png";

type Props = {
  avg_rank_tier: number;
};

const RankImage = ({ avg_rank_tier }: Props) => {
  switch (Math.floor(avg_rank_tier / 10)) {
    case 1:
      return <img src={rank1} alt="Herald Rank" className="w-8 h-8" />;
    case 2:
      return <img src={rank2} alt="Guardian Rank" className="w-8 h-8" />;
    case 3:
      return <img src={rank3} alt="Crusader Rank" className="w-8 h-8" />;
    case 4:
      return <img src={rank4} alt="Archon Rank" className="w-8 h-8" />;
    case 5:
      return <img src={rank5} alt="Legend Rank" className="w-8 h-8" />;
    case 6:
      return <img src={rank6} alt="Ancient Rank" className="w-8 h-8" />;
    case 7:
      return <img src={rank7} alt="Divine Rank" className="w-8 h-8" />;
    case 8:
      return <img src={rank8} alt="Immortal Rank" className="w-8 h-8" />;
    default:
      return <img src={rank0} alt="Uncalibrated" className="w-8 h-8" />;
  }
};

export default RankImage;
