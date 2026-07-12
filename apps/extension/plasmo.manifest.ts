import type { PlasmoManifest } from "plasmo"

const config: PlasmoManifest = {
  manifest_version: 3,
  name: "Meeting Copilot",
  description: "Real-time meeting copilot for supported web meeting platforms.",
  version: "0.1.0",
  permissions: ["tabs", "activeTab", "tabCapture", "storage"],
  host_permissions: [
    "http://localhost:8000/*",
    "https://meet.google.com/*",
    "https://*.google.com/*",
    "https://teams.microsoft.com/*",
    "https://teams.live.com/*",
    "https://app.zoom.us/*",
    "https://zoom.us/*"
  ],
  content_scripts: [
    {
      matches: ["https://meet.google.com/*"],
      js: ["src/content.ts"],
      run_at: "document_idle"
    },
    {
      matches: ["https://teams.microsoft.com/*", "https://teams.live.com/*"],
      js: ["src/content.ts"],
      run_at: "document_idle"
    },
    {
      matches: ["https://app.zoom.us/*", "https://zoom.us/*"],
      js: ["src/content.ts"],
      run_at: "document_idle"
    }
  ],
  action: {
    default_title: "Meeting Copilot"
  }
}

export default config