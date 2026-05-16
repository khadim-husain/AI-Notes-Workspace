import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { NoteService } from './notes.service';
import { sendSuccess, sendCreated, buildPaginationMeta } from '../../utils/response';
import { MESSAGES } from '../../constants';
import { AuthenticatedRequest } from '../../types';

export class NoteController {
  private noteService: NoteService;

  constructor() {
    this.noteService = new NoteService();
  }

  createNote = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const result = await this.noteService.createNote(req.user!.id, req.body);
    sendCreated(res, result, MESSAGES.NOTE_CREATED);
  });

  getNotes = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { total, notes } = await this.noteService.getNotes(req.user!.id, req.query);
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 20);
    
    sendSuccess(
      res, 
      notes, 
      MESSAGES.NOTES_FETCHED, 
      200, 
      buildPaginationMeta(total, page, limit)
    );
  });

  getNoteById = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const result = await this.noteService.getNoteById(req.params.id as string, req.user!.id);
    sendSuccess(res, result, MESSAGES.NOTE_FETCHED);
  });

  updateNote = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const result = await this.noteService.updateNote(req.params.id as string, req.user!.id, req.body);
    sendSuccess(res, result, MESSAGES.NOTE_UPDATED);
  });

  deleteNote = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    await this.noteService.deleteNote(req.params.id as string, req.user!.id);
    sendSuccess(res, null, MESSAGES.NOTE_DELETED);
  });

  archiveNote = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    await this.noteService.archiveNote(req.params.id as string, req.user!.id);
    sendSuccess(res, null, MESSAGES.NOTE_ARCHIVED);
  });

  restoreNote = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    await this.noteService.restoreNote(req.params.id as string, req.user!.id);
    sendSuccess(res, null, MESSAGES.NOTE_RESTORED);
  });

  duplicateNote = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const result = await this.noteService.duplicateNote(req.params.id as string, req.user!.id);
    sendCreated(res, result, MESSAGES.NOTE_DUPLICATED);
  });

  shareNote = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const result = await this.noteService.shareNote(req.params.id as string, req.user!.id, req.body);
    sendSuccess(res, result, MESSAGES.NOTE_SHARED);
  });

  getPublicNote = asyncHandler(async (req: Request, res: Response) => {
    const result = await this.noteService.getPublicNote(req.params.token as string);
    sendSuccess(res, result, MESSAGES.PUBLIC_NOTE_FETCHED);
  });

  getTags = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const result = await this.noteService.getTags(req.user!.id);
    sendSuccess(res, result, MESSAGES.TAGS_FETCHED);
  });
}
