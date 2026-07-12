export {}

function getZoomHints() {
  const leaveButton =
    document.querySelector('[aria-label*="leave" i]') ||
    document.querySelector('[aria-label*="end" i]')

  return {
    platform: "zoom",
    inMeeting: Boolean(leaveButton),
    href: window.location.href,
    title: document.title
  }
}

void chrome.runtime.sendMessage({
  type: "CONTENT_MEETING_CONTEXT",
  payload: {
    platform: "zoom",
    href: window.location.href,
    title: document.title
  }
})

console.debug("[meeting-copilot] Zoom content loaded", getZoomHints())