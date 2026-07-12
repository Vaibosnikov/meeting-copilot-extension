type ActiveCapture = {
  stream: MediaStream | null
  audioContext: AudioContext | null
  sourceNode: MediaStreamAudioSourceNode | null
  destinationNode: MediaStreamAudioDestinationNode | null
  keepAliveAudio: HTMLAudioElement | null
  tabId: number | null
  streamId: string | null
}

const activeCapture: ActiveCapture = {
  stream: null,
  audioContext: null,
  sourceNode: null,
  destinationNode: null,
  keepAliveAudio: null,
  tabId: null,
  streamId: null
}

async function stopActiveCapture() {
  if (activeCapture.keepAliveAudio) {
    activeCapture.keepAliveAudio.pause()
    activeCapture.keepAliveAudio.srcObject = null
    activeCapture.keepAliveAudio = null
  }

  if (activeCapture.sourceNode) {
    activeCapture.sourceNode.disconnect()
    activeCapture.sourceNode = null
  }

  if (activeCapture.destinationNode) {
    activeCapture.destinationNode.disconnect()
    activeCapture.destinationNode = null
  }

  if (activeCapture.audioContext) {
    await activeCapture.audioContext.close()
    activeCapture.audioContext = null
  }

  if (activeCapture.stream) {
    for (const track of activeCapture.stream.getTracks()) {
      track.stop()
    }
    activeCapture.stream = null
  }

  activeCapture.tabId = null
  activeCapture.streamId = null
}

async function startCaptureFromStreamId(tabId: number, streamId: string) {
  await stopActiveCapture()

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      mandatory: {
        chromeMediaSource: "tab",
        chromeMediaSourceId: streamId
      }
    } as MediaTrackConstraints,
    video: false
  })

  const audioTracks = stream.getAudioTracks()
  if (audioTracks.length === 0) {
    for (const track of stream.getTracks()) {
      track.stop()
    }
    throw new Error("No audio tracks found in the captured tab stream.")
  }

  const audioContext = new AudioContext()
  const sourceNode = audioContext.createMediaStreamSource(stream)
  const destinationNode = audioContext.createMediaStreamDestination()
  sourceNode.connect(destinationNode)

  const keepAliveAudio = new Audio()
  keepAliveAudio.autoplay = true
  keepAliveAudio.muted = false
  keepAliveAudio.srcObject = destinationNode.stream
  await keepAliveAudio.play()

  activeCapture.stream = stream
  activeCapture.audioContext = audioContext
  activeCapture.sourceNode = sourceNode
  activeCapture.destinationNode = destinationNode
  activeCapture.keepAliveAudio = keepAliveAudio
  activeCapture.tabId = tabId
  activeCapture.streamId = streamId
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.target !== "offscreen") {
    return
  }

  ;(async () => {
    try {
      if (message.type === "OFFSCREEN_START_CAPTURE") {
        const { tabId, streamId } = message.payload as { tabId: number; streamId: string }
        await startCaptureFromStreamId(tabId, streamId)
        sendResponse({
          ok: true,
          data: {
            tabId: activeCapture.tabId,
            active: true
          }
        })
        return
      }

      if (message.type === "OFFSCREEN_STOP_CAPTURE") {
        await stopActiveCapture()
        sendResponse({
          ok: true,
          data: {
            active: false
          }
        })
        return
      }

      if (message.type === "OFFSCREEN_GET_STATE") {
        sendResponse({
          ok: true,
          data: {
            active: !!activeCapture.stream,
            tabId: activeCapture.tabId
          }
        })
        return
      }

      sendResponse({
        ok: false,
        error: `Unsupported offscreen message type: ${String(message?.type)}`
      })
    } catch (error) {
      sendResponse({
        ok: false,
        error: error instanceof Error ? error.message : "Unknown offscreen error"
      })
    }
  })()

  return true
})