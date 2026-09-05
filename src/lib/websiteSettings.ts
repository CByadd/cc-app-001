import fs from "fs";
import path from "path";
import { DEFAULT_WEBSITE_SETTINGS, WebsiteSettings } from "@/types/websiteSettings";

const filePath = path.join(process.cwd(), "src/data/website-settings.json");

export function getWebsiteSettings(): WebsiteSettings {
  const defaults = { ...DEFAULT_WEBSITE_SETTINGS };
  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    return { ...defaults, ...JSON.parse(raw) };
  } catch {
    return defaults;
  }
}

export function updateWebsiteSettings(updates: Partial<WebsiteSettings>): WebsiteSettings {
  const current = getWebsiteSettings();
  const next: WebsiteSettings = { ...current, ...updates };
  fs.writeFileSync(filePath, JSON.stringify(next, null, 2));
  return next;
}
