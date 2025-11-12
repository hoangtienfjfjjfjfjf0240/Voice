
export type AppState = 'idle' | 'ready' | 'processing' | 'completed' | 'error';

export interface Log {
  timestamp: Date;
  message: string;
  type: 'info' | 'error' | 'success';
}

export interface Language {
  code: string;
  name: string;
}

export interface TtsVoice {
  id: string;
  name: string;
  description: string;
}

export interface ProcessingResult {
  language: string;
  text: string;
  audioUrl: string;
}
