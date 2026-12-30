import { useState } from "react";
import { IoIosPerson } from "react-icons/io";

type Props = {
  src: string;
};

const PlayerImage = ({ src }: Props) => {
  const [error, setError] = useState<boolean>(false);
  const onError = () => {
    setError(true);
  };

  return error ? (
    <IoIosPerson className="w-16 h-16 text-muted-foreground rounded-full ring-2 p-1 ring-border" />
  ) : (
    <img
      src={src}
      onError={onError}
      className="w-auto h-16 rounded-full ring-2 ring-border"
    />
  );
};

export default PlayerImage;
