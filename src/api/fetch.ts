export const BASE_URL = "https://api.opendota.com/api";

export class ApiError extends Error {
  constructor(public status: number) {
    super(`OpenDota request failed with status ${status}`);
    this.name = "ApiError";
  }
}

export const fetchJson = async <T = any>(url: string): Promise<T> => {
  const res = await fetch(url);
  if (!res.ok) {
    throw new ApiError(res.status);
  }
  // OpenDota answers unknown teams with an empty 200 response
  const body = await res.text();
  return body ? JSON.parse(body) : (null as T);
};
