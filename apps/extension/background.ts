export {}

chrome.runtime.onInstalled.addListener(() => {
  console.log("Meeting Copilot extension installed")
})

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "PING") {
    sendResponse({ ok: true, source: "background" })
    return
  }

  if (message?.type === "GET_API_BASE_URL") {
    sendResponse({
      ok: true,
      apiBaseUrl: process.env.PLASMO_PUBLIC_API_BASE_URL ?? "http://localhost:8000"
    })
  }
})