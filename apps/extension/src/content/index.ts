console.log("Meeting Copilot content script loaded")

void chrome.runtime.sendMessage({ type: "PING" }, (response) => {
  console.log("Background response:", response)
})