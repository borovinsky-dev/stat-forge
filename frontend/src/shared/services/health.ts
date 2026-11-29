import { apiRequest } from "./api";

export type ServiceStatus = "checking" | "online" | "offline" | "unknown";

export interface BackendHealth {
    api: "online";
    database: "online" | "offline";
    redis: "online" | "offline";
}

export function getBackendHealth(signal: AbortSignal): Promise<BackendHealth> {
    return apiRequest<BackendHealth>("/health", { signal });
}

export async function checkFrontendServer(signal: AbortSignal): Promise<ServiceStatus> {
    const response = await fetch("/", {
        method: "HEAD",
        cache: "no-store",
        signal,
    });

    if (!response.ok) throw new Error("Frontend server is unavailable.");
    return "online";
}
