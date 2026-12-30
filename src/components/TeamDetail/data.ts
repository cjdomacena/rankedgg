import { ApiError } from "../../api/fetch";
import type { TTeam } from "../../types";

export const teamName = (team: TTeam) => team.name?.trim() || team.tag?.trim() || `Team ${team.team_id}`;

export const teamRecords = <T,>(data: unknown): T[] => Array.isArray(data) ? data.filter((item): item is T => typeof item === "object" && item !== null) : [];

export const isNotFound = (error: unknown) => error instanceof ApiError && error.status === 404;
