export {}

function getTeamsHints() {
  const hangupButton =
    document.querySelector('[aria-label*="leave" i]') ||
    document.querySelector('[data-tid*="call-end" i]')

  return {
    platform: "microsoft-teams",
    inMeeting: Boolean(hangupButton),
    href: window.location.href,
    title: document.title
  }
}

void chrome.runtime.sendMessage({
  type: "CONTENT_MEETING_CONTEXT",
  payload: {
    platform: "microsoft-teams",
    href: window.location.href,
    title: document.title
  }
})

console.debug("[meeting-copilot] Microsoft Teams content loaded", getTeamsHints())