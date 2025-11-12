import React, { useState } from 'react';
import { SettingsIcon, SpeakerWaveIcon, LoadingIcon } from './icons';
import { TtsVoice } from '../types';
import { generateTTS } from '../services/ttsService';

interface SettingsSidebarProps {
  saveLogs: boolean;
  onSaveLogsChange: (value: boolean) => void;
  selectedVoice: string;
  onVoiceChange: (value: string) => void;
  voices: TtsVoice[];
  tonePrompt: string;
  onTonePromptChange: (value: string) => void;
  speakingRate: number;
  onSpeakingRateChange: (value: number) => void;
  onError: (message: string) => void;
}

const SettingsSidebar: React.FC<SettingsSidebarProps> = ({ 
  saveLogs, onSaveLogsChange, 
  selectedVoice, onVoiceChange, voices,
  tonePrompt, onTonePromptChange,
  speakingRate, onSpeakingRateChange,
  onError
}) => {
  const [isPreviewing, setIsPreviewing] = useState(false);

  const handlePreview = async () => {
    if (isPreviewing) return;
    setIsPreviewing(true);
    onError(''); // Clear previous errors
    try {
      const sampleText = "Hello, you can preview my voice here.";
      const audioUrl = await generateTTS(sampleText, selectedVoice, "Speak clearly and professionally.", 1.0);
      const audio = new Audio(audioUrl);
      audio.play();
      audio.onended = () => {
        URL.revokeObjectURL(audioUrl); // Clean up memory
      };
    } catch (error) {
      console.error("Failed to generate voice preview:", error);
      onError("Could not generate voice preview. Check your API key.");
    } finally {
      setIsPreviewing(false);
    }
  };


  return (
    <div className="bg-gray-800 rounded-lg p-6 shadow-lg space-y-6">
      <h2 className="text-xl font-semibold flex items-center gap-2 border-b border-gray-700 pb-4">
        <SettingsIcon />
        <span>Settings</span>
      </h2>
      
      <div>
        <div className="flex items-center justify-between mb-2">
            <label htmlFor="tts-voice" className="block font-medium text-gray-300">TTS Voice</label>
            <button
                onClick={handlePreview}
                disabled={isPreviewing}
                className="text-gray-400 hover:text-purple-400 disabled:text-gray-600 disabled:cursor-wait transition-colors"
                title="Preview selected voice"
            >
                {isPreviewing ? <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> : <SpeakerWaveIcon />}
            </button>
        </div>
        <select
            id="tts-voice"
            value={selectedVoice}
            onChange={(e) => onVoiceChange(e.target.value)}
            className="w-full bg-gray-900 border border-gray-600 text-gray-200 rounded-lg px-3 py-2 focus:ring-purple-500 focus:border-purple-500"
        >
            {voices.map(voice => (
                <option key={voice.id} value={voice.id}>{voice.name}</option>
            ))}
        </select>
        <p className="text-xs text-gray-400 mt-2">
            {voices.find(v => v.id === selectedVoice)?.description}
        </p>
      </div>

      <div>
        <label htmlFor="tone-prompt" className="block font-medium text-gray-300 mb-2">Voice Tone Prompt</label>
        <textarea
            id="tone-prompt"
            value={tonePrompt}
            onChange={(e) => onTonePromptChange(e.target.value)}
            placeholder="e.g., 'Say it excitedly', 'Speak calmly'"
            rows={3}
            className="w-full bg-gray-900 border border-gray-600 text-gray-200 rounded-lg px-3 py-2 focus:ring-purple-500 focus:border-purple-500"
        ></textarea>
        <p className="text-xs text-gray-400 mt-1">Instruct the AI on how to deliver the line.</p>
      </div>
      
      <div>
        <label htmlFor="speaking-rate" className="block font-medium text-gray-300 mb-2">
            Speaking Rate ({speakingRate.toFixed(2)}x)
        </label>
        <input
            id="speaking-rate"
            type="range"
            min="0.5"
            max="2.0"
            step="0.05"
            value={speakingRate}
            onChange={(e) => onSpeakingRateChange(parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
        />
      </div>

      <div className="flex items-center justify-between border-t border-gray-700 pt-4">
        <label htmlFor="save-logs" className="font-medium text-gray-300">Save process logs</label>
        <div className="relative inline-block w-10 mr-2 align-middle select-none transition duration-200 ease-in">
          <input
            type="checkbox"
            name="save-logs"
            id="save-logs"
            checked={saveLogs}
            onChange={(e) => onSaveLogsChange(e.target.checked)}
            className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer"
          />
          <label htmlFor="save-logs" className="toggle-label block overflow-hidden h-6 rounded-full bg-gray-600 cursor-pointer"></label>
        </div>
      </div>
       <style>{`
        .toggle-checkbox:checked {
          right: 0;
          border-color: #8B5CF6; /* purple-500 */
        }
        .toggle-checkbox:checked + .toggle-label {
          background-color: #8B5CF6; /* purple-500 */
        }
      `}</style>

      <div className="text-sm text-gray-500 border-t border-gray-700 pt-4">
        <p>All voices are generated using Gemini's high-quality Text-to-Speech models.</p>
      </div>
    </div>
  );
};

export default SettingsSidebar;