
import { GoogleGenAI, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("Gemini API key not found. Please set the API_KEY environment variable.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

// Helper to decode base64 string to Uint8Array
function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Helper to decode raw PCM data into an AudioBuffer
async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}


// Helper function to convert an AudioBuffer to a WAV Blob.
const bufferToWav = (buffer: AudioBuffer): Blob => {
  const numOfChan = buffer.numberOfChannels;
  const length = buffer.length * numOfChan * 2 + 44;
  const bufferArr = new ArrayBuffer(length);
  const view = new DataView(bufferArr);
  let pos = 0;

  function setUint16(data: number) {
    view.setUint16(pos, data, true);
    pos += 2;
  }
  function setUint32(data: number) {
    view.setUint32(pos, data, true);
    pos += 4;
  }

  setUint32(0x46464952); // "RIFF"
  setUint32(length - 8);
  setUint32(0x45564157); // "WAVE"
  setUint32(0x20746d66); // "fmt "
  setUint32(16);
  setUint16(1);
  setUint16(numOfChan);
  setUint32(buffer.sampleRate);
  setUint32(buffer.sampleRate * 2 * numOfChan);
  setUint16(numOfChan * 2);
  setUint16(16);
  setUint32(0x61746164); // "data"
  setUint32(length - pos - 4);

  const channels: Float32Array[] = [];
  for (let i = 0; i < buffer.numberOfChannels; i++) {
    channels.push(buffer.getChannelData(i));
  }
  
  let offset = 0;
  while (pos < length) {
    for (let i = 0; i < numOfChan; i++) {
      let sample = Math.max(-1, Math.min(1, channels[i][offset]));
      sample = (0.5 + sample < 0 ? sample * 32768 : sample * 32767) | 0;
      view.setInt16(pos, sample, true);
      pos += 2;
    }
    offset++;
  }

  return new Blob([view], { type: "audio/wav" });
};

export const generateTTS = async (text: string, voiceName: string, tonePrompt?: string, speakingRate: number = 1.0): Promise<string> => {
  console.log(`Generating TTS with Gemini for voice: ${voiceName}, speed: ${speakingRate}`);
  
  // Prepend the tone prompt to the text if provided
  const finalText = (tonePrompt && tonePrompt.trim() !== '') 
    ? `${tonePrompt.trim()}: ${text}` 
    : text;

  try {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: finalText }] }],
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                speakingRate: speakingRate,
                voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: voiceName },
                },
            },
        },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
        throw new Error("No audio data returned from Gemini TTS API.");
    }
    
    // The Gemini TTS API returns raw PCM data at 24000Hz, single channel.
    const SAMPLE_RATE = 24000;
    const NUM_CHANNELS = 1;
    
    // We need an AudioContext to decode the raw PCM data.
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: SAMPLE_RATE });
    const audioBytes = decode(base64Audio);
    
    const audioBuffer = await decodeAudioData(audioBytes, audioContext, SAMPLE_RATE, NUM_CHANNELS);
    const wavBlob = bufferToWav(audioBuffer);
    
    await audioContext.close();

    return URL.createObjectURL(wavBlob);

  } catch (error) {
    console.error("Error during Gemini TTS generation:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown TTS error";
    // Check for common API errors to provide better feedback
    if (errorMessage.includes("400") || errorMessage.includes("Invalid")) {
        throw new Error(`Gemini TTS generation failed. The request may have been invalid. Details: ${errorMessage}`);
    }
    throw new Error(`Gemini TTS generation failed: ${errorMessage}`);
  }
};
