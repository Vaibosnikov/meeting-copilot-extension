import { detectMeetingPlatform } from "./lib/meeting"

export {}

function emitMeetingContext() {
  const href = window.location.href
  const platform = detectMeetingPlatform(href)

  if (platform === "unknown") return

  void chrome.runtime.sendMessage({
    type: "CONTENT_MEETING_CONTEXT",
    payload: {
      platform,
      href,
      title: document.title
    }
  })
}

emitMeetingContext()

const titleElement = document.querySelector("title")

if (titleElement) {
  const titleObserver = new MutationObserver(() => {
    emitMeetingContext()
  })

  titleObserver.observe(titleElement, {
    subtree: true,
    childList: true,
    characterData: true
  })
}

window.addEventListener("focus", emitMeetingContext)
window.addEventListener("load", emitMeetingContext)
document.addEventListener("visibilitychange", emitMeetingContext)

setInterval(emitMeetingContext, 3000)