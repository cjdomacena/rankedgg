import { redirect } from "react-router";
import type { Route } from "./+types/guide-redirect";

export const loader = ({ params }: Pick<Route.LoaderArgs, "params">) =>
  redirect(params.id ? `/heroes/${params.id}?tab=guide` : "/heroes/all");
