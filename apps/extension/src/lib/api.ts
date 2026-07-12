import type { ApiCaptureSessionResponse } from "../types"

const API_BASE_URL = "http://localhost:8000"

export async function checkApiHealth() {
  const response = await fetch(`${API_BASE_URL}/health`, {
    method: "GET"
  })

  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`)
  }

  return response.json()
}

export async function createCaptureSession(input: {
  platform: string
  meetingUrl: string | null
  meetingTitle: string | null
  tabId: number
}) {
  const response = await fetch(`${API_BASE_URL}/api/v1/capture/session`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      platform: input.platform,
      meeting_url: input.meetingUrl,
      meeting_title: input.meetingTitle,
      tab_id: input.tabId
    })
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(text || `Capture session failed with status ${response.status}`)
  }

  return (await response.json()) as ApiCaptureSessionResponse
}