import { Outlet } from "react-router";
import { cacheHeaders, DAY } from "../api/opendota.server";

// the HTML is an empty shell that only changes on deploy, which purges the CDN
export const headers = () => cacheHeaders(DAY);

export default function ClientLayout() {
  return <Outlet />;
}
