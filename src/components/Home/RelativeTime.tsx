import { useSyncExternalStore } from "react";
import { formatStartTime } from "../../../utils";

const subscribe = () => () => {};

/**
 * The page is cached by the CDN, so "x minutes ago" is only worked out in the
 * browser. The server and hydration render the date in UTC.
 */
const RelativeTime = ({ time }: { time: number }) => {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
  const iso = new Date(time * 1000).toISOString();

  return (
    <time dateTime={iso}>
      {hydrated ? formatStartTime(time, 0) : iso.slice(0, 10)}
    </time>
  );
};

export default RelativeTime;
