import { defineManifest } from "@plasmo/config"

export default defineManifest(() => ({
  manifest_version: 3,
  name: "Meeting Copilot",
  version: "0.1.0",
  description: "AI meeting copilot for transcription and live guidance.",
  permissions: ["storage", "activeTab", "scripting", "tabs"],
  host_permissions: [
    "https://meet.google.com/*",
    "https://teams.microsoft.com/*",
    "https://*.zoom.us/*",
    "http://localhost:8000/*"
  ],
  action: {
    default_title: "Meeting Copilot"
  },
  options_page: "options.html"
}))