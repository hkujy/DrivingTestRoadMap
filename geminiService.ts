
import { GoogleGenAI, Type } from "@google/genai";
import { DrivingRoute, FilePayload } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const extractRoutesFromFiles = async (files: FilePayload[]): Promise<DrivingRoute[]> => {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    Analyze these documents/images of UK Driving Test Centre routes. 
    
    1. Identify the name of the Driving Test Centre.
    2. Extract each Route Number and its sequence of Road/Direction steps.
    3. For each step:
       - Provide estimated decimal latitude and longitude.
       - IMPORTANT: Set "isRoundabout": true if the instruction involves a roundabout (e.g., "1st exit at roundabout", "Circulate roundabout").
    
    Return the data as a clean JSON array of routes.
    Each route should have:
    - "routeNumber": string
    - "testCentreName": string
    - "steps": array of { "road": string, "direction": string, "lat": number, "lng": number, "isRoundabout": boolean }
    
    Ensure the coordinates are specifically placed at the junctions or road segments mentioned.
  `;

  const parts = files.map(file => ({
    inlineData: {
      mimeType: file.mimeType,
      data: file.data
    }
  }));

  try {
    const response = await ai.models.generateContent({
      model,
      contents: { parts: [...parts, { text: prompt }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              routeNumber: { type: Type.STRING },
              testCentreName: { type: Type.STRING },
              steps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    road: { type: Type.STRING },
                    direction: { type: Type.STRING },
                    lat: { type: Type.NUMBER },
                    lng: { type: Type.NUMBER },
                    isRoundabout: { type: Type.BOOLEAN }
                  },
                  required: ["road", "direction", "lat", "lng"]
                }
              }
            },
            required: ["routeNumber", "testCentreName", "steps"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No data returned from AI");
    return JSON.parse(text) as DrivingRoute[];
  } catch (error) {
    console.error("Gemini Extraction Error:", error);
    throw error;
  }
};
