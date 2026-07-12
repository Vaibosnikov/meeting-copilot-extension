export {}

function getMeetHints() {
  const captionsButton =
    document.querySelector('[aria-label*="captions" i]') ||
    document.querySelector('[data-tooltip*="captions" i]')

  const leaveButton =
    document.querySelector('[aria-label*="leave call" i]') ||
    document.querySelector('[aria-label*="leave" i]')

  return {
    platform: "google-meet",
    inMeeting: Boolean(leaveButton),
    captionsAvailable: Boolean(captionsButton),
    href: window.location.href,
    title: document.title
  }
}

void chrome.runtime.sendMessage({
  type: "CONTENT_MEETING_CONTEXT",
  payload: {
    platform: "google-meet",
    href: window.location.href,
    title: document.title
  }
})

console.debug("[meeting-copilot] Google Meet content loaded", getMeetHints())