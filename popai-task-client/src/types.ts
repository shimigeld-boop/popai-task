export interface TranscriptLine {
  speaker: string;
  text: string;
}

export interface CallRecord {
  call_id: string;
  user_id: string;
  transcript: string | TranscriptLine[];
  call_setup_timestamp: string;
  call_disconnected_timestamp: string;
  duration: number;
  call_direction: string;
}
