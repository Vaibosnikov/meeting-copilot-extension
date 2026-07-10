chrome.runtime.onInstalled.addListener(() => {
  console.log("Meeting Copilot extension installed")
})

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "PING") {
    sendResponse({ ok: true, source: "service-worker" })
  }
})