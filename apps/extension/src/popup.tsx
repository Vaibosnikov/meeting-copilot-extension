import { useEffect, useMemo, useState } from "react"
import { createCaptureSession } from "./lib/api"
import type { PopupState } from "./types"

const initialState: PopupState = {
  backgroundConnected: false,
  apiOk: false,
  meeting: {
    tabId: null,
    windowId: null,
    url: null,
    title: null,
    platform: "unknown",
    supported: false
  },
  capture: {
    sessionId: null,
    startedAt: null,
    status: "idle",
    error: null
  },
  debugTabs: []
}

async function sendRuntimeMessage<T = unknown>(message: unknown): Promise<T> {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(message, (response) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message))
        return
      }

      if (!response?.ok) {
        reject(new Error(response?.error || "Unknown runtime error"))
        return
      }

      resolve(response.data as T)
    })
  })
}

function getPlatformLabel(platform: PopupState["meeting"]["platform"]) {
  switch (platform) {
    case "google-meet":
      return "Google Meet"
    case "microsoft-teams":
      return "Microsoft Teams"
    case "zoom":
      return "Zoom"
    default:
      return "Not a supported meeting tab"
  }
}

function getCaptureButtonLabel(status: PopupState["capture"]["status"]) {
  if (status === "starting") return "Starting capture..."
  if (status === "capturing") return "Capture running"
  return "Start capture"
}

export default function Popup() {
  const [state, setState] = useState<PopupState>(initialState)
  const [busy, setBusy] = useState(false)

  const statusText = useMemo(() => {
    if (state.capture.error) return state.capture.error
    if (state.capture.status === "capturing") return "Audio capture active for this tab."
    if (state.capture.status === "starting") return "Starting tab audio capture..."
    if (state.meeting.supported) return "Supported meeting tab detected."
    return "Open Google Meet, Teams, or Zoom Web in the active tab."
  }, [state])

  async function refreshState(
    messageType: "POPUP_GET_STATE" | "POPUP_RECHECK_API" = "POPUP_GET_STATE"
  ) {
    const nextState = await sendRuntimeMessage<PopupState>({ type: messageType })
    setState(nextState)
  }

  async function handleStartCapture() {
    if (!state.meeting.tabId || !state.meeting.supported) return

    setBusy(true)
    setState((current) => ({
      ...current,
      capture: {
        ...current.capture,
        status: "starting",
        error: null
      }
    }))

    try {
      const streamId = await chrome.tabCapture.getMediaStreamId({
        targetTabId: state.meeting.tabId
      })

      if (!streamId) {
        throw new Error("Chrome did not return a stream ID for this tab.")
      }

      const startResult = await sendRuntimeMessage<{
        status: PopupState["capture"]["status"]
      }>({
        type: "POPUP_START_CAPTURE",
        payload: {
          tabId: state.meeting.tabId,
          streamId
        }
      })

      const apiSession = await createCaptureSession({
        platform: state.meeting.platform,
        meetingUrl: state.meeting.url,
        meetingTitle: state.meeting.title,
        tabId: state.meeting.tabId
      })

      setState((current) => ({
        ...current,
        capture: {
          sessionId: apiSession.session_id,
          startedAt: apiSession.started_at,
          status: startResult?.status ?? "capturing",
          error: null
        }
      }))
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to start capture"
      setState((current) => ({
        ...current,
        capture: {
          ...current.capture,
          status: "error",
          error: message
        }
      }))
    } finally {
      setBusy(false)
    }
  }

  async function handleStopCapture() {
    setBusy(true)

    try {
      await sendRuntimeMessage({
        type: "POPUP_STOP_CAPTURE"
      })

      setState((current) => ({
        ...current,
        capture: {
          sessionId: null,
          startedAt: null,
          status: current.meeting.supported ? "ready" : "idle",
          error: null
        }
      }))
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to stop capture"
      setState((current) => ({
        ...current,
        capture: {
          ...current.capture,
          status: "error",
          error: message
        }
      }))
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    void refreshState("POPUP_GET_STATE")
  }, [])

  const canStartCapture =
    state.apiOk &&
    state.meeting.supported &&
    state.capture.status !== "starting" &&
    state.capture.status !== "capturing" &&
    !busy

  const canStopCapture = state.capture.status === "capturing" && !busy

  return (
    <div
      style={{
        width: 380,
        padding: 16,
        fontFamily:
          'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        background: "#f5f7fb",
        color: "#0f172a"
      }}>
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #dbe2ea",
          borderRadius: 14,
          padding: 18,
          boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)"
        }}>
        <h1 style={{ margin: 0, fontSize: 28, lineHeight: 1.1 }}>Meeting Copilot</h1>
        <p style={{ margin: "10px 0 16px", color: "#475569", fontSize: 14 }}>
          Detect the current meeting tab and start tab-audio capture for the supported platform.
        </p>

        <div style={{ display: "grid", gap: 8, marginBottom: 16, fontSize: 14 }}>
          <div>
            <strong>Background:</strong>{" "}
            {state.backgroundConnected ? "connected (background)" : "offline"}
          </div>
          <div>
            <strong>API:</strong> {state.apiOk ? "ok" : "offline"}
          </div>
          <div>
            <strong>Platform:</strong> {getPlatformLabel(state.meeting.platform)}
          </div>
          <div>
            <strong>Title:</strong> {state.meeting.title ?? "No active tab title"}
          </div>
          <div>
            <strong>Status:</strong> {state.capture.status}
          </div>
          {state.capture.sessionId ? (
            <div>
              <strong>Session:</strong> {state.capture.sessionId}
            </div>
          ) : null}
        </div>

        <div
          style={{
            background: "#eef4ff",
            border: "1px solid #cdddff",
            color: "#1e3a8a",
            borderRadius: 12,
            padding: 12,
            fontSize: 13,
            marginBottom: 16
          }}>
          {statusText}
        </div>

        <div style={{ display: "grid", gap: 10, marginBottom: 16 }}>
          <button
            onClick={() => void refreshState("POPUP_RECHECK_API")}
            disabled={busy}
            style={{
              border: 0,
              borderRadius: 10,
              background: "#0f766e",
              color: "white",
              padding: "12px 14px",
              fontWeight: 600,
              cursor: busy ? "not-allowed" : "pointer",
              opacity: busy ? 0.7 : 1
            }}>
            Re-check API
          </button>

          <button
            onClick={() => void handleStartCapture()}
            disabled={!canStartCapture}
            style={{
              border: 0,
              borderRadius: 10,
              background: canStartCapture ? "#1d4ed8" : "#94a3b8",
              color: "white",
              padding: "12px 14px",
              fontWeight: 600,
              cursor: canStartCapture ? "pointer" : "not-allowed"
            }}>
            {getCaptureButtonLabel(state.capture.status)}
          </button>

          <button
            onClick={() => void handleStopCapture()}
            disabled={!canStopCapture}
            style={{
              border: 0,
              borderRadius: 10,
              background: canStopCapture ? "#b91c1c" : "#cbd5e1",
              color: "white",
              padding: "12px 14px",
              fontWeight: 600,
              cursor: canStopCapture ? "pointer" : "not-allowed"
            }}>
            Stop capture
          </button>
        </div>

        <div
          style={{
            borderTop: "1px solid #e2e8f0",
            paddingTop: 12
          }}>
          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>Debug tabs</div>

          <div
            style={{
              display: "grid",
              gap: 8,
              maxHeight: 220,
              overflowY: "auto"
            }}>
            {state.debugTabs.length === 0 ? (
              <div style={{ fontSize: 12, color: "#64748b" }}>
                No tabs returned by chrome.tabs.query.
              </div>
            ) : (
              state.debugTabs.map((tab, index) => (
                <div
                  key={`${tab.id ?? "null"}-${index}`}
                  style={{
                    border: "1px solid #e2e8f0",
                    borderRadius: 10,
                    padding: 10,
                    background: tab.platform !== "unknown" ? "#ecfeff" : "#f8fafc",
                    fontSize: 12
                  }}>
                  <div>
                    <strong>ID:</strong> {tab.id ?? "null"}
                  </div>
                  <div>
                    <strong>Active:</strong> {tab.active ? "yes" : "no"}
                  </div>
                  <div>
                    <strong>Platform:</strong> {tab.platform}
                  </div>
                  <div>
                    <strong>Title:</strong> {tab.title ?? "null"}
                  </div>
                  <div
                    style={{
                      wordBreak: "break-word",
                      color: "#475569"
                    }}>
                    <strong>URL:</strong> {tab.url ?? "null"}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}