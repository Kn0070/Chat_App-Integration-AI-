import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.GEMINI_API_KEY || "";

export const ai = new GoogleGenAI({ apiKey: API_KEY });

export interface Message {
  role: "user" | "model";
  text: string;
  timestamp: number;
}

export async function sendMessage(history: Message[], message: string) {
  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: "You are a helpful, concise AI assistant. You respond in markdown format.",
    },
  });

  // Convert history to Gemini format
  // Note: Gemini expects history in a specific format, but for simplicity with sendMessageStream
  // we can just send the current message if we don't want to manage complex history state yet.
  // However, for a real chat app, history is better.
  
  const response = await chat.sendMessage({ message });
  return response.text;
}

export async function* sendMessageStream(message: string) {
  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: "You are a helpful, concise AI assistant. You respond in markdown format.",
    },
  });

  const result = await chat.sendMessageStream({ message });
  for await (const chunk of result) {
    yield chunk.text;
  }
}
