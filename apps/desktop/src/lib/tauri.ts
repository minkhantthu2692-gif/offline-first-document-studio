import { invoke } from "@tauri-apps/api/core";

export type HealthStatus = {
  status: string;
  app_name: string;
  version: string;
};

export async function getHealth(): Promise<HealthStatus> {
  return invoke<HealthStatus>("get_health");
}
