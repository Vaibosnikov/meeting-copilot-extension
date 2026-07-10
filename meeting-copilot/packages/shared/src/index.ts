export type TranscriptEvent = {
  type: 'partial' | 'final'
  text: string
  sequence: number
}
