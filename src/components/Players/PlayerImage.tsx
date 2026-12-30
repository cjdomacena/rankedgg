import { useState } from "react";
import { IoIosPerson } from "react-icons/io";

type Props = {
  src?: string;
};

const PlayerImage = ({ src }: Props) => {
  const [failed, setFailed] = useState<string>();

  return !src || failed === src ? (
    <IoIosPerson aria-hidden="true" className="size-10 shrink-0 rounded-full p-1 text-muted-foreground ring-2 ring-border sm:size-12" />
  ) : (
    <img
      src={src}
      alt=""
      loading="lazy"
      onError={() => setFailed(src)}
      className="size-10 shrink-0 rounded-full object-cover ring-2 ring-border sm:size-12"
    />
  );
};

export default PlayerImage;
