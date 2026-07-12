export type MeetingPlatform = "google-meet" | "microsoft-teams" | "zoom" | "unknown"

export type CaptureStatus =
  | "idle"
  | "ready"
  | "starting"
  | "capturing"
  | "stopping"
  | "error"

export interface MeetingTabInfo {
  tabId: number | null
  windowId: number | null
  url: string | null
  title: string | null
  platform: MeetingPlatform
  supported: boolean
}

export interface DebugTabInfo {
  id: number | null
  active: boolean
  title: string | null
  url: string | null
  platform: MeetingPlatform
}

export interface CaptureSession {
  sessionId: string | null
  startedAt: string | null
  status: CaptureStatus
  error: string | null
}

export interface PopupState {
  backgroundConnected: boolean
  apiOk: boolean
  meeting: MeetingTabInfo
  capture: CaptureSession
  debugTabs: DebugTabInfo[]
}

export type RuntimeMessage =
  | { type: "POPUP_GET_STATE" }
  | { type: "POPUP_RECHECK_API" }
  | { type: "POPUP_START_CAPTURE"; payload: { tabId: number } }
  | { type: "POPUP_STOP_CAPTURE" }
  | {
      type: "CONTENT_MEETING_CONTEXT"
      payload: {
        platform: MeetingPlatform
        href: string
        title: string
        tabId?: number | null
      }
    }

export interface ApiCaptureSessionResponse {
  session_id: string
  status: string
  started_at: string
}