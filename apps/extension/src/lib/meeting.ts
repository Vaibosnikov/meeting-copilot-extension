import type { DebugTabInfo, MeetingPlatform, MeetingTabInfo } from "../types"

const GOOGLE_MEET_HOSTS = ["meet.google.com"]
const TEAMS_HOSTS = ["teams.microsoft.com", "teams.live.com"]
const ZOOM_HOSTS = ["app.zoom.us", "zoom.us"]

export function detectMeetingPlatform(url?: string | null): MeetingPlatform {
  if (!url) return "unknown"

  try {
    const parsed = new URL(url)
    const host = parsed.hostname.toLowerCase()

    if (GOOGLE_MEET_HOSTS.some((value) => host === value || host.endsWith(`.${value}`))) {
      return "google-meet"
    }

    if (TEAMS_HOSTS.some((value) => host === value || host.endsWith(`.${value}`))) {
      return "microsoft-teams"
    }

    if (ZOOM_HOSTS.some((value) => host === value || host.endsWith(`.${value}`))) {
      return "zoom"
    }

    return "unknown"
  } catch {
    return "unknown"
  }
}

export function isSupportedMeetingPlatform(platform: MeetingPlatform) {
  return platform !== "unknown"
}

export function toMeetingTabInfo(tab?: chrome.tabs.Tab): MeetingTabInfo {
  const platform = detectMeetingPlatform(tab?.url)

  return {
    tabId: tab?.id ?? null,
    windowId: tab?.windowId ?? null,
    url: tab?.url ?? null,
    title: tab?.title ?? null,
    platform,
    supported: isSupportedMeetingPlatform(platform)
  }
}

export function toDebugTabInfo(tab: chrome.tabs.Tab): DebugTabInfo {
  return {
    id: tab.id ?? null,
    active: Boolean(tab.active),
    title: tab.title ?? null,
    url: tab.url ?? null,
    platform: detectMeetingPlatform(tab.url)
  }
}

export function fromContentContext(input: {
  tabId?: number | null
  windowId?: number | null
  href: string
  title: string
}): MeetingTabInfo {
  const platform = detectMeetingPlatform(input.href)

  return {
    tabId: input.tabId ?? null,
    windowId: input.windowId ?? null,
    url: input.href,
    title: input.title,
    platform,
    supported: isSupportedMeetingPlatform(platform)
  }
}

export async function getAllTabsDebug(): Promise<DebugTabInfo[]> {
  const allTabs = await chrome.tabs.query({})

  return allTabs.map(toDebugTabInfo).slice(0, 12)
}