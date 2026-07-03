const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

function isLoopbackHost(hostname: string) {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
}

export function resolveApiBaseUrl() {
  if (typeof window === "undefined") {
    return configuredApiUrl;
  }

  try {
    const url = new URL(configuredApiUrl);
    const currentHost = window.location.hostname;

    if (isLoopbackHost(url.hostname) && !isLoopbackHost(currentHost)) {
      url.hostname = currentHost;
    }

    return url.origin;
  } catch {
    return configuredApiUrl;
  }
}

export function apiRequestUrl(path: string) {
  return `${resolveApiBaseUrl()}${path}`;
}
