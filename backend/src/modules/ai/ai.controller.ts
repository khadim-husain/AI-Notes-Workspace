import { Response } from 'express';
import asyncHandler from 'express-async-handler';
import { AIService } from './ai.service';
import { sendSuccess } from '../../utils/response';
import { MESSAGES } from '../../constants';
import { AuthenticatedRequest } from '../../types';
import { BadRequestError } from '../../utils/errors';
import { logger } from '../../utils/logger';

export class AIController {
  private aiService: AIService;

  constructor() {
    this.aiService = new AIService();
  }

  generateSummary = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { noteId, content } = req.body;
    if (!content) throw new BadRequestError('Content is required');
    
    const result = await this.aiService.generateSummary(req.user!.id, noteId, content);
    sendSuccess(res, result, MESSAGES.AI_SUCCESS);
  });

  suggestTitles = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { content } = req.body;
    if (!content) throw new BadRequestError('Content is required');

    const result = await this.aiService.suggestTitles(req.user!.id, content);
    sendSuccess(res, result, MESSAGES.AI_SUCCESS);
  });

  extractActionItems = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { noteId, content } = req.body;
    if (!content) throw new BadRequestError('Content is required');

    const result = await this.aiService.extractActionItems(req.user!.id, noteId, content);
    sendSuccess(res, result, MESSAGES.AI_SUCCESS);
  });

  improveWriting = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { content } = req.body;
    if (!content) throw new BadRequestError('Content is required');

    const result = await this.aiService.improveWriting(req.user!.id, content);
    sendSuccess(res, result, MESSAGES.AI_SUCCESS);
  });

  getUsage = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const result = await this.aiService.getUsage(req.user!.id);
    sendSuccess(res, result, MESSAGES.FETCH_SUCCESS);
  });

  chat = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { noteId, content, history } = req.body;
    
    if (!content || typeof content !== 'string') {
      throw new BadRequestError('Content is required and must be a string');
    }

    try {
      const result = await this.aiService.chat(req.user!.id, noteId, content, history || []);
      sendSuccess(res, result, MESSAGES.AI_SUCCESS);
    } catch (error: any) {
      logger.error('AI Chat Error:', error);
      throw error;
    }
  });

  generateNote = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { prompt } = req.body;
    if (!prompt) throw new BadRequestError('Prompt is required');

    const result = await this.aiService.generateNote(req.user!.id, prompt);
    sendSuccess(res, result, MESSAGES.AI_SUCCESS);
  });
}
