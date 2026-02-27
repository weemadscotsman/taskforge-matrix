import { GoogleGenAI, Type } from "@google/genai";
import { QuestDifficulty, QuestPriority } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = "gemini-3-flash-preview";

export const forgeEpicQuest = async (
  task: string, 
  difficulty: QuestDifficulty,
  priority: QuestPriority
): Promise<{ epicName: string; flavorText: string }> => {
  try {
    const prompt = `
      Transform this mundane task into an epic, cyberpunk/sci-fi matrix style quest name.
      Task: "${task}"
      Difficulty: ${difficulty}
      Priority: ${priority}
      
      Return JSON.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            epicName: { type: Type.STRING, description: "The cool sci-fi name of the quest" },
            flavorText: { type: Type.STRING, description: "A short, 1-sentence cryptic matrix description" }
          },
          required: ["epicName", "flavorText"]
        }
      }
    });

    const json = JSON.parse(response.text || "{}");
    return {
      epicName: json.epicName || `Operation: ${task}`,
      flavorText: json.flavorText || "The system requires completion of this protocol."
    };

  } catch (error) {
    console.error("Gemini Forge Error:", error);
    // Fallback
    return {
      epicName: `Protocol: ${task.toUpperCase()}`,
      flavorText: "System link unstable. Local protocol initiated."
    };
  }
};

export const generateCompletionMessage = async (questName: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Write a very short (max 15 words) congratulatory message for completing the cyberpunk quest: "${questName}". Use words like "System", "Upload", "Sync", "Matrix".`,
    });
    return response.text?.trim() || "System synchronization complete.";
  } catch (error) {
    return "Upload complete. Data synced.";
  }
};

export const generateTitle = async (level: number): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Generate a single cool 2-word cyberpunk hacker rank/title for a user who just reached level ${level}. E.g. "Neon Ghost", "Code Breaker", "Root Admin".`,
    });
    return response.text?.trim() || `Operator Lvl ${level}`;
  } catch (error) {
    return `Operator Lvl ${level}`;
  }
};