type QueryValue =
  | string
  | number
  | boolean
  | Date
  | null
  | undefined
  | QueryValue[]
  | Record<string, unknown>;

/**
 * Build a query string from a flat filter object.
 * Objects are JSON encoded so future nested filters can reuse the same helper.
 */
export function buildQueryString(params?: Record<string, QueryValue>): string {
  if (!params || Object.keys(params).length === 0) return "";

  const searchParams = new URLSearchParams();

  const appendParam = (key: string, value: QueryValue) => {
    if (value === undefined || value === null) return;

    if (Array.isArray(value)) {
      value.forEach((v) => appendParam(key, v));
    } else if (value instanceof Date) {
      searchParams.set(key, value.toISOString());
    } else if (typeof value === "object") {
      searchParams.set(key, JSON.stringify(value));
    } else {
      searchParams.set(key, String(value));
    }
  };

  Object.entries(params).forEach(([key, value]) => appendParam(key, value));

  const qs = searchParams.toString();

  return qs ? `?${qs}` : "";
}

/**
 * Build a path and replace route params, e.g. "/users/:id".
 */
export function buildPath(path: string, params?: Record<string, string | number>): string {
  if (!params) return path;

  return path.replace(/:(\w+)/g, (_, key) => {
    const value = params[key];

    if (value === undefined) throw new Error(`Missing path parameter: ${key}`);

    return String(value);
  });
}
