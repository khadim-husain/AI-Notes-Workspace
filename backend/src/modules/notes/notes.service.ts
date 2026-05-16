import { NoteRepository } from './notes.repository';
import { CreateNoteDto, UpdateNoteDto, ShareNoteDto } from './notes.validation';
import { NotFoundError, ForbiddenError } from '../../utils/errors';
import { countWords, estimateReadTime, stripHtml } from '../../utils/helpers';
import { MESSAGES } from '../../constants';
import { logger } from '../../utils/logger';

export class NoteService {
  private noteRepository: NoteRepository;

  constructor() {
    this.noteRepository = new NoteRepository();
  }

  async createNote(userId: string, data: CreateNoteDto) {
    const contentText = stripHtml(data.content);
    const wordCount = countWords(contentText);
    const readTime = estimateReadTime(wordCount);

    const noteData: any = {
      title: data.title,
      content: data.content,
      contentText,
      wordCount,
      readTime,
      status: data.status || 'DRAFT',
      visibility: data.visibility || 'PRIVATE',
      isFavorited: data.isFavorited || false,
      isPinned: data.isPinned || false,
      user: { connect: { id: userId } },
    };

    if (data.categoryId) {
      noteData.category = { connect: { id: data.categoryId } };
    }

    if (data.parentNoteId) {
      noteData.parentNote = { connect: { id: data.parentNoteId } };
    }

    if (data.tags && data.tags.length > 0) {
      const tagConnections = await Promise.all(
        data.tags.map(async (tagName) => {
          const tag = await this.noteRepository.findOrCreateTag(tagName, userId);
          return { id: tag.id };
        })
      );
      noteData.tags = { connect: tagConnections };
    }

    return this.noteRepository.createNote(noteData);
  }

  async getNotes(userId: string, query: any) {
    const { page = 1, limit = 20, search, tag, categoryId, status, isArchived, isFavorited, isPinned, sortBy, sortOrder } = query;
    const skip = (Number(page) - 1) * Number(limit);

    return this.noteRepository.findMany({
      userId,
      skip,
      limit: Number(limit),
      search,
      tag,
      categoryId,
      status,
      isArchived: isArchived !== undefined ? isArchived === 'true' : undefined,
      isFavorited: isFavorited !== undefined ? isFavorited === 'true' : undefined,
      isPinned: isPinned !== undefined ? isPinned === 'true' : undefined,
      sortBy,
      sortOrder,
    });
  }

  async getNoteById(id: string, userId: string) {
    const note = await this.noteRepository.findNoteById(id, userId);
    if (!note) throw new NotFoundError(MESSAGES.NOTE_NOT_FOUND);
    return note;
  }

  async updateNote(id: string, userId: string, data: UpdateNoteDto) {
    const existingNote = await this.getNoteById(id, userId);

    const updateData: any = { ...data };

    if (data.content !== undefined) {
      const contentText = stripHtml(data.content);
      const wordCount = countWords(contentText);
      const readTime = estimateReadTime(wordCount);
      updateData.contentText = contentText;
      updateData.wordCount = wordCount;
      updateData.readTime = readTime;
      updateData.lastEditedAt = new Date();
    }

    if (data.tags) {
      // Disconnect all existing tags and connect new ones
      updateData.tags = {
        set: [], // Disconnect all
        connect: await Promise.all(
          data.tags.map(async (tagName) => {
            const tag = await this.noteRepository.findOrCreateTag(tagName, userId);
            return { id: tag.id };
          })
        )
      };
    }

    if (data.categoryId === null) {
      updateData.category = { disconnect: true };
    } else if (data.categoryId) {
      updateData.category = { connect: { id: data.categoryId } };
    }

    return this.noteRepository.updateNote(id, userId, updateData);
  }

  async deleteNote(id: string, userId: string) {
    await this.getNoteById(id, userId);
    return this.noteRepository.deleteNote(id, userId);
  }

  async archiveNote(id: string, userId: string) {
    await this.getNoteById(id, userId);
    return this.noteRepository.updateNote(id, userId, { isArchived: true, status: 'ARCHIVED' });
  }

  async restoreNote(id: string, userId: string) {
    await this.getNoteById(id, userId);
    return this.noteRepository.updateNote(id, userId, { isArchived: false, status: 'DRAFT', deletedAt: null });
  }

  async duplicateNote(id: string, userId: string) {
    const note = await this.getNoteById(id, userId);
    
    const duplicateData: any = {
      title: `${note.title} (Copy)`,
      content: note.content,
      contentText: note.contentText,
      wordCount: note.wordCount,
      readTime: note.readTime,
      status: 'DRAFT',
      visibility: 'PRIVATE',
      user: { connect: { id: userId } },
    };

    if (note.categoryId) {
      duplicateData.category = { connect: { id: note.categoryId } };
    }

    if (note.tags.length > 0) {
      duplicateData.tags = {
        connect: note.tags.map(tag => ({ id: tag.id }))
      };
    }

    return this.noteRepository.createNote(duplicateData);
  }

  async shareNote(id: string, userId: string, data: ShareNoteDto) {
    await this.getNoteById(id, userId);

    return this.noteRepository.createSharedNote({
      note: { connect: { id } },
      sharedBy: { connect: { id: userId } },
      isPublic: data.isPublic ?? true,
      canEdit: data.canEdit ?? false,
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
      password: data.password, // Ideally hashed
    });
  }

  async getPublicNote(shareToken: string) {
    const sharedNote = await this.noteRepository.findSharedNoteByToken(shareToken);
    
    if (!sharedNote || !sharedNote.isPublic) {
      throw new NotFoundError(MESSAGES.SHARE_LINK_NOT_FOUND);
    }

    if (sharedNote.expiresAt && sharedNote.expiresAt < new Date()) {
      throw new ForbiddenError(MESSAGES.SHARE_LINK_EXPIRED);
    }

    // Increment view count
    await prisma.sharedNote.update({
      where: { id: sharedNote.id },
      data: { viewCount: { increment: 1 } }
    });

    return sharedNote.note;
  }

  async getTags(userId: string) {
    return this.noteRepository.findTagsByUserId(userId);
  }
}
import { prisma } from '../../config/database';
