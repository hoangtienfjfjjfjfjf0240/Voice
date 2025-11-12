
import { Language, TtsVoice } from './types';

export const AVAILABLE_LANGUAGES: Language[] = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'it', name: 'Italian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'pl', name: 'Polish' },
  { code: 'ru', name: 'Russian' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'zh', name: 'Chinese' },
  { code: 'vi', name: 'Vietnamese' },
];

export const PROCESS_STAGES: string[] = [
    "Start",
    "Audio Extract",
    "Speech-to-Text",
    "Translate",
    "Generate TTS",
    "Save Result"
];

export const GEMINI_TTS_VOICES: TtsVoice[] = [
    { id: 'Zephyr', name: 'Zephyr (Social)', description: 'Energetic & engaging, perfect for social media.' },
    { id: 'Kore', name: 'Kore (Narration)', description: 'Clear & professional, great for tutorials.' },
    { id: 'Puck', name: 'Puck (Storyteller)', description: 'Warm & friendly, ideal for storytelling.' },
    { id: 'Charon', name: 'Charon (Deep)', description: 'Deep & authoritative, for serious content.' },
    { id: 'Fenrir', name: 'Fenrir (Youthful)', description: 'Youthful & upbeat, good for vlogs.' }
];
