export type TranscriptEvent = {
  type: "partial" | "final"
  text: string
  sequence: number
}

export type HealthResponse = {
  status: string
}