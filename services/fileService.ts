
import { Log, ProcessingResult } from "../types";
import { DownloadIcon } from "../components/icons";
import React from 'react';
import { createRoot } from 'react-dom/client';

// Helper function to convert an AudioBuffer to a WAV Blob.
// This is necessary because the browser doesn't have a native "export as WAV" function.
const bufferToWav = (buffer: AudioBuffer): Blob => {
  const numOfChan = buffer.numberOfChannels;
  const length = buffer.length * numOfChan * 2 + 44;
  const bufferArr = new ArrayBuffer(length);
  const view = new DataView(bufferArr);
  const channels: Float32Array[] = [];
  let i: number;
  let sample: number;
  let offset = 0;
  let pos = 0;

  // Function to write a 16-bit integer
  function setUint16(data: number) {
    view.setUint16(pos, data, true);
    pos += 2;
  }

  // Function to write a 32-bit integer
  function setUint32(data: number) {
    view.setUint32(pos, data, true);
    pos += 4;
  }

  // Write WAVE header
  setUint32(0x46464952); // "RIFF"
  setUint32(length - 8); // file length - 8
  setUint32(0x45564157); // "WAVE"

  setUint32(0x20746d66); // "fmt " chunk
  setUint32(16); // length = 16
  setUint16(1); // PCM (uncompressed)
  setUint16(numOfChan);
  setUint32(buffer.sampleRate);
  setUint32(buffer.sampleRate * 2 * numOfChan); // avg. bytes/sec
  setUint16(numOfChan * 2); // block-align
  setUint16(16); // 16-bit

  setUint32(0x61746164); // "data" - chunk
  setUint32(length - pos - 4); // chunk length

  // Get channel data
  for (i = 0; i < buffer.numberOfChannels; i++) {
    channels.push(buffer.getChannelData(i));
  }

  // Write interleaved PCM data
  while (pos < length) {
    for (i = 0; i < numOfChan; i++) {
      // Interleave channels
      sample = Math.max(-1, Math.min(1, channels[i][offset])); // Clamp
      sample = (0.5 + sample < 0 ? sample * 32768 : sample * 32767) | 0; // Scale to 16-bit signed int
      view.setInt16(pos, sample, true); // Write 16-bit sample
      pos += 2;
    }
    offset++; // Next source sample
  }

  return new Blob([view], { type: "audio/wav" });
};

// Implements audio extraction from video/audio files and normalizes it to a WAV file.
export const extractOrNormalizeAudio = async (file: File): Promise<Blob> => {
    console.log(`Starting audio extraction for ${file.name}...`);
    // Use the browser's built-in AudioContext to decode the media file.
    // Modern browsers can decode audio from common video containers (e.g., MP4).
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    try {
        const fileBuffer = await file.arrayBuffer();
        const decodedBuffer = await audioContext.decodeAudioData(fileBuffer);
        
        console.log("Successfully decoded audio data. Normalizing to 16kHz mono WAV.");

        // Normalize to 16kHz mono for better speech recognition performance.
        const TARGET_SAMPLE_RATE = 16000;
        // We want mono audio, so numberOfChannels is 1.
        const offlineContext = new OfflineAudioContext(1, Math.ceil(decodedBuffer.duration * TARGET_SAMPLE_RATE), TARGET_SAMPLE_RATE);
        
        const source = offlineContext.createBufferSource();
        source.buffer = decodedBuffer;
        source.connect(offlineContext.destination);
        source.start(0);

        const renderedBuffer = await offlineContext.startRendering();
        return bufferToWav(renderedBuffer);

    } catch (error) {
        console.error("Audio processing failed:", error);
        throw new Error("Could not extract or process audio from the file. It may be an unsupported format.");
    } finally {
        // Clean up the audio context.
        if (audioContext.state !== 'closed') {
            await audioContext.close();
        }
    }
};

const createDownloadLink = (blob: Blob, fileName: string, fileDescription: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.className = 'flex items-center px-3 py-1.5 bg-gray-700 text-gray-200 text-sm font-medium rounded-md hover:bg-gray-600 transition-colors';

  const iconContainer = document.createElement('span');
  const root = createRoot(iconContainer);
  // FIX: Replaced JSX syntax with React.createElement to avoid compilation errors in a .ts file.
  root.render(React.createElement(DownloadIcon));
  link.appendChild(iconContainer);
  link.append(fileDescription);
  
  return link;
};


// Generates downloadable files for the user
export const generateDownloadables = async (
  transcriptData: object,
  logs: Log[] | null,
  audioResults: ProcessingResult[]
): Promise<void> => {
  const downloadContainer = document.getElementById('download-links');
  if (!downloadContainer) return;

  // Clear previous links
  downloadContainer.innerHTML = '<span class="font-semibold mr-4">Downloads:</span>';

  // 1. Transcript JSON
  const transcriptBlob = new Blob([JSON.stringify(transcriptData, null, 2)], { type: 'application/json' });
  downloadContainer.appendChild(createDownloadLink(transcriptBlob, 'transcript.json', 'Transcript.json'));

  // 2. Process Log TXT
  if (logs) {
    const logText = logs.map(log => `[${log.timestamp.toISOString()}] ${log.message}`).join('\n');
    const logBlob = new Blob([logText], { type: 'text/plain' });
    downloadContainer.appendChild(createDownloadLink(logBlob, 'process_log.txt', 'Log.txt'));
  }

  // 3. Audio files
  for (const result of audioResults) {
      try {
        const response = await fetch(result.audioUrl);
        const audioBlob = await response.blob();
        // Gemini TTS returns raw PCM data which we convert to WAV.
        downloadContainer.appendChild(createDownloadLink(audioBlob, `voice_${result.language}.wav`, `${result.language.toUpperCase()}.wav`));
      } catch (error) {
          console.error(`Failed to fetch and create download for ${result.language}:`, error);
      }
  }
};
