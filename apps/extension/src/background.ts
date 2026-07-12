import { checkApiHealth } from "./lib/api"
import {
  detectMeetingPlatform,
  fromContentContext,
  getAllTabsDebug,
  toMeetingTabInfo
} from "./lib/meeting"
import type { CaptureSession, MeetingTabInfo, PopupState, RuntimeMessage } from "./types"

export {}

chrome.runtime.onInstalled.addListener(() => {
  console.log("[meeting-copilot] background installed")
})

let captureState: CaptureSession = {
  sessionId: null,
  startedAt: null,
  status: "idle",
  error: null
}

let lastKnownMeetingTab: MeetingTabInfo = {
  tabId: null,
  windowId: null,
  url: null,
  title: null,
  platform: "unknown",
  supported: false
}

async function setLastKnownTabFromId(tabId?: number | null) {
  if (typeof tabId !== "number") return

  try {
    const tab = await chrome.tabs.get(tabId)
    const next = toMeetingTabInfo(tab)

    if (next.supported) {
      lastKnownMeetingTab = next
    }
  } catch {
    // ignore lookup failures
  }
}

chrome.tabs.onActivated.addListener((activeInfo) => {
  void setLastKnownTabFromId(activeInfo.tabId)
})

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  const candidateUrl = changeInfo.url ?? tab.url
  const candidateTitle = changeInfo.title ?? tab.title
  const platform = detectMeetingPlatform(candidateUrl)

  if (platform !== "unknown") {
    lastKnownMeetingTab = {
      tabId,
      windowId: tab.windowId ?? null,
      url: candidateUrl ?? null,
      title: candidateTitle ?? null,
      platform,
      supported: true
    }
  }
})

async function buildPopupState(): Promise<PopupState> {
  let apiOk = false

  try {
    await checkApiHealth()
    apiOk = true
  } catch {
    apiOk = false
  }

  const debugTabs = await getAllTabsDebug()
  const meeting = lastKnownMeetingTab
  const meetingDetected = meeting.supported && Boolean(meeting.url)

  if (captureState.status === "idle" && meetingDetected) {
    captureState = {
      ...captureState,
      status: "ready"
    }
  }

  if (!meetingDetected && captureState.status === "ready") {
    captureState = {
      ...captureState,
      status: "idle"
    }
  }

  return {
    backgroundConnected: true,
    apiOk,
    meeting,
    capture: captureState,
    debugTabs
  }
}

chrome.runtime.onMessage.addListener((message: RuntimeMessage, sender, sendResponse) => {
  void (async () => {
    try {
      switch (message.type) {
        case "POPUP_GET_STATE": {
          const state = await buildPopupState()
          sendResponse({ ok: true, data: state })
          return
        }

        case "POPUP_RECHECK_API": {
          const state = await buildPopupState()
          sendResponse({ ok: true, data: state })
          return
        }

        case "POPUP_START_CAPTURE": {
          captureState = {
            ...captureState,
            status: "starting",
            error: null
          }

          sendResponse({ ok: true, data: captureState })
          return
        }

        case "POPUP_STOP_CAPTURE": {
          captureState = {
            sessionId: null,
            startedAt: null,
            status: "idle",
            error: null
          }

          sendResponse({ ok: true, data: captureState })
          return
        }

        case "CONTENT_MEETING_CONTEXT": {
          lastKnownMeetingTab = fromContentContext({
            tabId: sender.tab?.id ?? message.payload.tabId ?? null,
            windowId: sender.tab?.windowId ?? null,
            href: message.payload.href,
            title: message.payload.title
          })

          sendResponse({ ok: true, data: lastKnownMeetingTab })
          return
        }

        default: {
          sendResponse({ ok: false, error: "Unknown message type" })
        }
      }
    } catch (error) {
      const messageText = error instanceof Error ? error.message : "Unknown background error"
      captureState = {
        ...captureState,
        status: "error",
        error: messageText
      }
      sendResponse({ ok: false, error: messageText })
    }
  })()

  return true
})