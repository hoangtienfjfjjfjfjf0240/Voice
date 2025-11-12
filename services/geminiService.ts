
import { GoogleGenAI, Type } from "@google/genai";

const API_KEY = process.env.API_KEY;

// Conditionally initialize the AI client.
const ai = API_KEY ? new GoogleGenAI({ apiKey: API_KEY }) : null;

if (!ai) {
  console.warn("Gemini API key not found. Using mocked data for transcription and translation.");
}


const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      // result contains the data as a base64 encoded string, remove the prefix
      const base64String = (reader.result as string).split(',')[1];
      resolve(base64String);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};


// Implements real audio transcription using Gemini's multimodal capabilities.
export const transcribeAudio = async (audioFile: Blob): Promise<{ original_language: string; transcript: string; }> => {
  if (!ai) {
    console.warn("Gemini API key not found. Using mocked transcription data.");
    await new Promise(resolve => setTimeout(resolve, 1500));
    return {
      original_language: 'en',
      transcript: "This is a mocked transcript because the Gemini API key is missing. Please provide an API key to enable real transcription.",
    };
  }

  console.log("Starting real audio transcription with Gemini for blob size:", audioFile.size);
  
  const base64Audio = await blobToBase64(audioFile);
  
  const audioPart = {
    inlineData: {
      mimeType: 'audio/wav',
      data: base64Audio,
    },
  };

  const textPart = {
    text: "Transcribe the audio and identify the language spoken. Respond with a JSON object containing two keys: 'language' (the BCP-47 language code) and 'transcript' (the full transcription).",
  };
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [audioPart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                language: {
                    type: Type.STRING,
                    description: 'The BCP-47 code for the language spoken in the audio (e.g., "en-US", "es").'
                },
                transcript: {
                    type: Type.STRING,
                    description: 'The full transcribed text from the audio.'
                }
            },
            required: ['language', 'transcript']
        }
      }
    });

    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);
    
    // The language code from Gemini might be specific (e.g., en-US), simplify to the base code (e.g., 'en').
    const languageCode = result.language.split('-')[0];
    
    return {
      original_language: languageCode,
      transcript: result.transcript,
    };
  } catch (error) {
      console.error("Error during Gemini audio transcription:", error);
      throw new Error("Failed to transcribe audio with Gemini. The model may not have been able to process the audio, or the audio is silent.");
  }
};

export const translateText = async (text: string, targetLanguages: string[]): Promise<{[key: string]: string}> => {
  if (!ai) {
    console.warn("No API Key, returning mocked translations.");
    const mockTranslations: {[key: string]: string} = {};
    for (const lang of targetLanguages) {
        mockTranslations[lang] = `[Mock translation for ${lang}] ${text}`;
    }
    await new Promise(resolve => setTimeout(resolve, 1000 * targetLanguages.length));
    return mockTranslations;
  }

  const translations: {[key: string]: string} = {};

  for (const lang of targetLanguages) {
    const prompt = `Translate the following English text to the language with code "${lang}". Only return the translated text, without any introductory phrases or explanations.\n\nText: "${text}"`;
    
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      translations[lang] = response.text.trim();
    } catch (error) {
        console.error(`Error translating to ${lang}:`, error);
        translations[lang] = `Error: Could not translate to ${lang}.`;
        throw new Error(`Failed to translate to ${lang}.`);
    }
  }
  return translations;
};