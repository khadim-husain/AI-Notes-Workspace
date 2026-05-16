import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../../config/env';
import { prisma } from '../../config/database';
import { logger } from '../../utils/logger';
import { BadRequestError, InternalError } from '../../utils/errors';
import { AIFeature } from '@prisma/client';

export class AIService {
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor() {
    if (!env.GEMINI_API_KEY || env.GEMINI_API_KEY === 'your_gemini_api_key_here' || env.GEMINI_API_KEY.includes('your-gemini')) {
      logger.error('❌ AI Service Error: Valid GEMINI_API_KEY is missing in .env');
    } else {
      const maskedKey = `${env.GEMINI_API_KEY.substring(0, 6)}...${env.GEMINI_API_KEY.substring(env.GEMINI_API_KEY.length - 4)}`;
      logger.info(`🤖 AI Service initialized with model: ${env.GEMINI_MODEL}`);
      logger.info(`🔑 API Key detected: ${maskedKey}`);
    }
    this.genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY || 'invalid_key');
    this.model = this.genAI.getGenerativeModel({ model: env.GEMINI_MODEL });
  }

  private async getModel() {
    return this.model;
  }

  private async trackUsage(params: {
    userId: string;
    noteId?: string;
    feature: AIFeature;
    prompt: string;
    response: string;
    inputTokens: number;
    outputTokens: number;
    latencyMs: number;
  }) {
    return prisma.aIUsage.create({
      data: {
        userId: params.userId,
        noteId: params.noteId,
        feature: params.feature,
        prompt: params.prompt,
        response: params.response,
        inputTokens: params.inputTokens,
        outputTokens: params.outputTokens,
        totalTokens: params.inputTokens + params.outputTokens,
        latencyMs: params.latencyMs,
      }
    });
  }

  async generateSummary(userId: string, noteId: string, content: string) {
    const startTime = Date.now();
    const prompt = `Please provide a concise and professional summary of the following note content. Use bullet points if necessary:\n\n${content}`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      const latencyMs = Date.now() - startTime;

      // Track usage (mock tokens for now as Gemini SDK doesn't return them easily in this call)
      await this.trackUsage({
        userId,
        noteId,
        feature: 'SUMMARY',
        prompt,
        response: text,
        inputTokens: content.length / 4, // Rough estimate
        outputTokens: text.length / 4,
        latencyMs,
      });

      // Update note with summary
      await prisma.note.update({
        where: { id: noteId },
        data: { summary: text }
      });

      return { summary: text };
    } catch (error: any) {
      logger.error('Gemini generateSummary error:', error);
      this.handleAIError(error, 'generate summary');
    }
  }

  private handleAIError(error: any, action: string) {
    const originalMessage = error.message || '';
    
    if (originalMessage.includes('API key not valid')) {
      throw new InternalError('AI Error: Gemini API key is invalid. Please check your .env file.');
    }
    
    if (originalMessage.includes('Quota exceeded') || originalMessage.includes('429')) {
      const retryMatch = originalMessage.match(/retry in ([\d.]+)s/i);
      const retryInfo = retryMatch ? ` Please retry in ${retryMatch[1]} seconds.` : '';
      throw new InternalError(`AI Error: Your Google Gemini API quota has been exceeded.${retryInfo} Consider switching to a different model or checking your Google AI Studio billing.`);
    }
    
    throw new InternalError(`Failed to ${action} with AI: ${originalMessage}`);
  }

  async suggestTitles(userId: string, content: string) {
    const startTime = Date.now();
    const prompt = `Based on the following content, suggest 5 creative and relevant titles for a note. Return them as a JSON array of strings:\n\n${content}`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      let text = response.text();
      
      // Clean JSON if Gemini wraps it in markdown
      text = text.replace(/```json|```/g, '').trim();
      
      const titles = JSON.parse(text);
      const latencyMs = Date.now() - startTime;

      await this.trackUsage({
        userId,
        feature: 'TITLE_SUGGESTION',
        prompt,
        response: text,
        inputTokens: content.length / 4,
        outputTokens: text.length / 4,
        latencyMs,
      });

      return { titles };
    } catch (error: any) {
      logger.error('Gemini suggestTitles error:', error);
      this.handleAIError(error, 'suggest titles');
    }
  }

  async extractActionItems(userId: string, noteId: string, content: string) {
    const startTime = Date.now();
    const prompt = `Extract actionable tasks or "to-do" items from the following content. Return them as a JSON array of objects with "task" and "priority" (Low, Medium, High) fields:\n\n${content}`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      let text = response.text();
      
      text = text.replace(/```json|```/g, '').trim();
      const actionItems = JSON.parse(text);
      const latencyMs = Date.now() - startTime;

      await this.trackUsage({
        userId,
        noteId,
        feature: 'ACTION_ITEMS',
        prompt,
        response: text,
        inputTokens: content.length / 4,
        outputTokens: text.length / 4,
        latencyMs,
      });

      return { actionItems };
    } catch (error: any) {
      logger.error('Gemini extractActionItems error:', error);
      this.handleAIError(error, 'extract action items');
    }
  }

  async improveWriting(userId: string, content: string) {
    const startTime = Date.now();
    const prompt = `Rewrite the following content to be more professional, clear, and engaging while maintaining the original meaning:\n\n${content}`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      const latencyMs = Date.now() - startTime;

      await this.trackUsage({
        userId,
        feature: 'IMPROVE_WRITING',
        prompt,
        response: text,
        inputTokens: content.length / 4,
        outputTokens: text.length / 4,
        latencyMs,
      });

      return { improvedContent: text };
    } catch (error: any) {
      logger.error('Gemini improveWriting error:', error);
      this.handleAIError(error, 'improve writing');
    }
  }

  async getUsage(userId: string) {
    const totalRequests = await prisma.aIUsage.count({ where: { userId } });
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const requestsToday = await prisma.aIUsage.count({
      where: { userId, createdAt: { gte: today } }
    });

    const firstDayOfMonth = new Date();
    firstDayOfMonth.setDate(1);
    firstDayOfMonth.setHours(0, 0, 0, 0);
    const requestsThisMonth = await prisma.aIUsage.count({
      where: { userId, createdAt: { gte: firstDayOfMonth } }
    });

    const tokenAgg = await prisma.aIUsage.aggregate({
      where: { userId },
      _sum: { totalTokens: true },
      _max: { createdAt: true }
    });

    return {
      totalRequests,
      requestsToday,
      requestsThisMonth,
      tokensUsed: tokenAgg._sum.totalTokens || 0,
      tokensLimit: 100000,
      lastUsed: tokenAgg._max.createdAt ? tokenAgg._max.createdAt.toISOString() : new Date().toISOString()
    };
  }

  async generateNote(userId: string, prompt: string) {
    const startTime = Date.now();
    const systemPrompt = `You are a creative writing assistant. Based on the user's prompt, generate a professional, well-structured note. 
      Return the result as a JSON object with "title" and "content" fields. 
      The content should be in Markdown format.
      User Prompt: ${prompt}`;

    try {
      const result = await this.model.generateContent(systemPrompt);
      const response = await result.response;
      let text = response.text();
      
      text = text.replace(/```json|```/g, '').trim();
      const generated = JSON.parse(text);
      const latencyMs = Date.now() - startTime;

      await this.trackUsage({
        userId,
        feature: 'CHAT', // Using CHAT as placeholder for usage tracking if FEATURE is not updated in Prisma
        prompt,
        response: text,
        inputTokens: prompt.length / 4,
        outputTokens: text.length / 4,
        latencyMs,
      });

      return generated;
    } catch (error: any) {
      logger.error('Gemini generateNote error:', error);
      this.handleAIError(error, 'generate note');
    }
  }

  async chat(userId: string, noteId: string, content: string, history: any[] = []) {
    const startTime = Date.now();
    
    try {
      let noteContext = '';
      if (noteId) {
        const note = await prisma.note.findUnique({
          where: { id: noteId },
          select: { title: true, content: true }
        });
        if (note) {
          noteContext = `Note Title: ${note.title}\nNote Content: ${note.content}\n\n`;
        }
      }

      const chatSession = this.model.startChat({
        history: history.map((m: any) => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }],
        })),
      });

      const fullPrompt = `${noteContext}User Message: ${content}`;
      const result = await chatSession.sendMessage(fullPrompt);
      const response = await result.response;
      const text = response.text();

      const latencyMs = Date.now() - startTime;

      await this.trackUsage({
        userId,
        noteId,
        feature: 'CHAT',
        prompt: content,
        response: text,
        inputTokens: (noteContext.length + content.length) / 4,
        outputTokens: text.length / 4,
        latencyMs,
      });

      return {
        id: Math.random().toString(36).substring(7),
        role: 'assistant',
        content: text,
        createdAt: new Date().toISOString()
      };
    } catch (error: any) {
      logger.error('Gemini chat error:', error);
      this.handleAIError(error, 'chat');
    }
  }
}
