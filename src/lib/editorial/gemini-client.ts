import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

export interface GeminiClientOptions {
  apiKey?: string;
  model?: string;
  maxRetries?: number;
}

export interface GeminiResponse<T> {
  data: T;
  model: string;
  tokenUsage: {
    promptTokens: number;
    candidatesTokens: number;
    totalTokens: number;
  };
  durationMs: number;
}

export class GeminiEditorialClient {
  private ai: GoogleGenAI | null = null;
  private modelName: string;
  private maxRetries: number;
  public isLive: boolean;

  constructor(options?: GeminiClientOptions) {
    const apiKey = options?.apiKey || process.env.GEMINI_API_KEY;
    this.modelName = options?.model || process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
    this.maxRetries = options?.maxRetries ?? 3;

    if (apiKey && apiKey !== 'your-gemini-api-key-here' && !apiKey.startsWith('mock-')) {
      try {
        this.ai = new GoogleGenAI({ apiKey });
        this.isLive = true;
      } catch {
        this.ai = null;
        this.isLive = false;
      }
    } else {
      this.ai = null;
      this.isLive = false;
    }
  }

  public getModelName(): string {
    return this.modelName;
  }

  public async generateStructured<T>(
    prompt: string,
    systemInstruction: string,
    schema: z.ZodType<T>,
    fallbackData?: T
  ): Promise<GeminiResponse<T>> {
    const startTime = Date.now();

    // Dry-run / mock mode if API key is not live
    if (!this.isLive || !this.ai) {
      if (!fallbackData) {
        throw new Error('Gemini API key is not configured and no mock fallback was provided.');
      }
      return {
        data: fallbackData,
        model: `${this.modelName}-dryrun`,
        tokenUsage: { promptTokens: 0, candidatesTokens: 0, totalTokens: 0 },
        durationMs: Date.now() - startTime,
      };
    }

    let lastError: Error | null = null;
    let delayMs = 1000;

    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        const response = await this.ai.models.generateContent({
          model: this.modelName,
          contents: prompt,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            temperature: 0.2, // Low temperature for high factual adherence
          },
        });

        const text = response.text?.trim() || '';
        let jsonParsed: unknown;
        try {
          jsonParsed = JSON.parse(text);
        } catch {
          // Attempt markdown json fence extraction if present
          const match = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
          if (match) {
            jsonParsed = JSON.parse(match[1]);
          } else {
            throw new Error(`Gemini response is not valid JSON: ${text.slice(0, 150)}...`);
          }
        }

        const validated = schema.safeParse(jsonParsed);
        if (!validated.success) {
          throw new Error(`Schema validation failed on Gemini output: ${validated.error.message}`);
        }

        const usage = response.usageMetadata;
        return {
          data: validated.data,
          model: this.modelName,
          tokenUsage: {
            promptTokens: usage?.promptTokenCount || 0,
            candidatesTokens: usage?.candidatesTokenCount || 0,
            totalTokens: usage?.totalTokenCount || 0,
          },
          durationMs: Date.now() - startTime,
        };
      } catch (err) {
        lastError = err as Error;
        const errMsg = lastError.message.toLowerCase();
        const isRateLimit = errMsg.includes('429') || errMsg.includes('quota') || errMsg.includes('resource_exhausted');
        const isServerUnavailable = errMsg.includes('503') || errMsg.includes('overloaded');

        if ((isRateLimit || isServerUnavailable) && attempt < this.maxRetries) {
          await new Promise(r => setTimeout(r, delayMs));
          delayMs *= 2;
          continue;
        }

        if (attempt >= this.maxRetries) {
          break;
        }
      }
    }

    // If retries exhausted and fallback data exists, return fallback with error warning
    if (fallbackData) {
      console.warn(`[Gemini Pipeline Warning] API failed after ${this.maxRetries} attempts (${lastError?.message}). Using grounded fallback.`);
      return {
        data: fallbackData,
        model: `${this.modelName}-fallback`,
        tokenUsage: { promptTokens: 0, candidatesTokens: 0, totalTokens: 0 },
        durationMs: Date.now() - startTime,
      };
    }

    throw new Error(`Gemini generation failed: ${lastError?.message}`);
  }
}
