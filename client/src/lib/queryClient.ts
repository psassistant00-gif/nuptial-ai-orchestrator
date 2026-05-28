import { QueryClient, QueryFunction } from "@tanstack/react-query";
import { supabase } from "./supabaseClient";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

type ApiOptions = Omit<RequestInit, "body"> & { body?: unknown };

export async function apiRequest<T = any>(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<T>;
export async function apiRequest<T = any>(
  url: string,
  options?: ApiOptions | string,
  data?: unknown,
): Promise<T>;
export async function apiRequest<T = any>(
  first: string,
  second?: string | ApiOptions,
  third?: unknown,
): Promise<T> {
  const firstIsUrl = first.startsWith("/");
  const url = firstIsUrl ? first : String(second);
  const method = firstIsUrl
    ? (typeof second === "string" ? second : second?.method) || "GET"
    : first;
  const optionBody = firstIsUrl && typeof second === "object" ? second.body : undefined;
  const bodyData = third ?? optionBody;
  const headersFromOptions = firstIsUrl && typeof second === "object" ? second.headers : undefined;
  const requestOptions = firstIsUrl && typeof second === "object" ? second : {};
  const { data: authData } = await supabase.auth.getSession();
  const token = authData.session?.access_token;
  const res = await fetch(url, {
    ...requestOptions,
    method,
    headers: {
      ...(bodyData ? { "Content-Type": "application/json" } : {}),
      ...(headersFromOptions || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: bodyData
      ? typeof bodyData === "string" || bodyData instanceof FormData
        ? bodyData
        : JSON.stringify(bodyData)
      : undefined,
    credentials: "include",
  });

  await throwIfResNotOk(res);
  const text = await res.text();
  return text ? JSON.parse(text) : ({} as T);
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const { data: authData } = await supabase.auth.getSession();
    const token = authData.session?.access_token;
    const res = await fetch(queryKey[0] as string, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
