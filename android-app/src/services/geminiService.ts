import { GoogleGenAI, Type, Schema } from '@google/genai';
import { PredictionResult } from '../types';

// Set your Gemini API key via environment variable EXPO_PUBLIC_GEMINI_API_KEY
// or replace the string below for testing
const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? '';

const getClient = () => new GoogleGenAI({ apiKey: API_KEY });

export const analyzeMatch = async (
  homeTeam: string,
  awayTeam: string,
  league: string,
  currentScore: string,
  currentMinute: string,
  context: string,
): Promise<PredictionResult> => {
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      homeWin: { type: Type.NUMBER, description: 'Prob of Home Win (0-1)' },
      draw: { type: Type.NUMBER, description: 'Prob of Draw (0-1)' },
      awayWin: { type: Type.NUMBER, description: 'Prob of Away Win (0-1)' },
      doubleChance1X: { type: Type.NUMBER, description: 'Prob of Home Win OR Draw (0-1)' },
      doubleChanceX2: { type: Type.NUMBER, description: 'Prob of Away Win OR Draw (0-1)' },
      over05: { type: Type.NUMBER, description: 'Prob of Over 0.5 Total Goals (0-1)' },
      over15: { type: Type.NUMBER, description: 'Prob of Over 1.5 Total Goals (0-1)' },
      reasoning: { type: Type.STRING, description: 'Strategic analysis of the match.' },
      confidence: { type: Type.NUMBER, description: 'Confidence score (0-100)' },
    },
    required: ['homeWin', 'draw', 'awayWin', 'doubleChance1X', 'doubleChanceX2', 'over05', 'over15', 'reasoning', 'confidence'],
  };

  try {
    const ai = getClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-preview-05-20',
      contents: `Analyze this live football match for a second-half betting strategy.
      Match: ${homeTeam} vs ${awayTeam} (${league}).
      Current State: Minute ${currentMinute}, Score ${currentScore}.
      Additional Context: ${context || 'None provided.'}

      Analyze game flow, momentum, and likelihood of more goals.
      Provide realistic probabilities for: Double Chance, Over 0.5 Goals, Over 1.5 Goals.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: schema,
      },
    });

    const text = response.text;
    if (!text) throw new Error('Empty response from Gemini');
    return JSON.parse(text) as PredictionResult;
  } catch (error) {
    console.error('Gemini Analysis Error:', error);
    return {
      homeWin: 0.4,
      draw: 0.3,
      awayWin: 0.3,
      doubleChance1X: 0.7,
      doubleChanceX2: 0.6,
      over05: 0.85,
      over15: 0.55,
      reasoning: 'Analysis unavailable. Using statistical averages. Please check your API key.',
      confidence: 40,
    };
  }
};
