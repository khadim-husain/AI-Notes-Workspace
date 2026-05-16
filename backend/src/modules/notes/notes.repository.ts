import { Note, Prisma, Tag, Category } from '@prisma/client';
import { prisma } from '../../config/database';

export class NoteRepository {
  async createNote(data: Prisma.NoteCreateInput): Promise<Note> {
    return prisma.note.create({ data });
  }

  async findNoteById(id: string, userId: string): Promise<(Note & { tags: Tag[], category: Category | null }) | null> {
    return prisma.note.findFirst({
      where: { id, userId, deletedAt: null },
      include: { tags: true, category: true },
    });
  }

  async updateNote(id: string, userId: string, data: Prisma.NoteUpdateInput): Promise<Note> {
    return prisma.note.update({
      where: { id, userId },
      data,
    });
  }

  async deleteNote(id: string, userId: string): Promise<Note> {
    return prisma.note.update({
      where: { id, userId },
      data: { deletedAt: new Date(), status: 'DELETED' },
    });
  }

  async forceDeleteNote(id: string, userId: string): Promise<Note> {
    return prisma.note.delete({
      where: { id, userId },
    });
  }

  async findMany(params: {
    userId: string;
    skip?: number;
    limit?: number;
    search?: string;
    tag?: string;
    categoryId?: string;
    status?: string;
    isArchived?: boolean;
    isFavorited?: boolean;
    isPinned?: boolean;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const { 
      userId, skip, limit, search, tag, categoryId, 
      status, isArchived, isFavorited, isPinned, 
      sortBy = 'updatedAt', sortOrder = 'desc' 
    } = params;

    const where: Prisma.NoteWhereInput = {
      userId,
      deletedAt: null,
      isArchived: isArchived ?? false,
    };

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { contentText: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (tag) {
      where.tags = { some: { name: tag } };
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (status) {
      where.status = status as any;
    }

    if (isFavorited !== undefined) {
      where.isFavorited = isFavorited;
    }

    if (isPinned !== undefined) {
      where.isPinned = isPinned;
    }

    const [total, notes] = await Promise.all([
      prisma.note.count({ where }),
      prisma.note.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: { tags: true, category: true },
      }),
    ]);

    return { total, notes };
  }

  async findOrCreateTag(name: string, userId: string): Promise<Tag> {
    return prisma.tag.upsert({
      where: { name_userId: { name, userId } },
      update: {},
      create: { name, userId },
    });
  }

  async createSharedNote(data: Prisma.SharedNoteCreateInput) {
    return prisma.sharedNote.create({ data });
  }

  async findSharedNoteByToken(shareToken: string) {
    return prisma.sharedNote.findUnique({
      where: { shareToken },
      include: { note: { include: { tags: true, user: { select: { firstName: true, lastName: true, username: true } } } } },
    });
  }

  async findTagsByUserId(userId: string): Promise<Tag[]> {
    return prisma.tag.findMany({
      where: { userId },
      orderBy: { name: 'asc' },
    });
  }
}
