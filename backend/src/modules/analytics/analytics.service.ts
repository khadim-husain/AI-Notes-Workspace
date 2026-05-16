import { prisma } from '../../config/database';
import { getDateRange } from '../../utils/helpers';

export class AnalyticsService {
  async getDashboardStats(userId: string) {
    const [
      totalNotes,
      archivedNotes,
      favoritedNotes,
      publicNotesCount,
      totalWords,
      totalTags,
      recentNotes,
      aiUsageCount,
    ] = await Promise.all([
      prisma.note.count({ where: { userId, deletedAt: null } }),
      prisma.note.count({ where: { userId, status: "ARCHIVED", deletedAt: null } }),
      prisma.note.count({ where: { userId, isFavorited: true, deletedAt: null } }),
      prisma.note.count({ where: { userId, visibility: "PUBLIC", deletedAt: null } }),
      prisma.note.aggregate({ where: { userId, deletedAt: null }, _sum: { wordCount: true } }),
      prisma.tag.count({ where: { userId } }),
      prisma.note.findMany({
        where: { userId, deletedAt: null },
        orderBy: { updatedAt: 'desc' },
        take: 10,
        include: { tags: true }
      }),
      prisma.aIUsage.count({ where: { userId } }),
    ]);

    // Weekly notes count
    const last7Days = getDateRange(7);
    const weeklyNotes = await prisma.note.groupBy({
      by: ['createdAt'],
      where: {
        userId,
        createdAt: { gte: last7Days.gte },
        deletedAt: null
      },
      _count: { id: true },
    });

    // Most used tags
    const topTags = await prisma.tag.findMany({
      where: { userId },
      include: {
        _count: {
          select: { notes: true }
        }
      },
      orderBy: {
        notes: { _count: 'desc' }
      },
      take: 5
    });

    const productivityScore = Math.min(100, Math.floor((totalNotes * 5) + (aiUsageCount * 2)));

    return {
      totalNotes,
      totalWords: totalWords._sum.wordCount || 0,
      totalAIRequests: aiUsageCount,
      favoritesCount: favoritedNotes,
      archivedCount: archivedNotes,
      publicNotesCount,
      productivityScore,
      weeklyStats: [], // Needs more logic to map to WeeklyStats[]
      dailyActivity: [], // Needs more logic
      topTags: topTags.map(tag => ({
        tag: tag.name,
        count: tag._count.notes,
        percentage: totalNotes > 0 ? Math.floor((tag._count.notes / totalNotes) * 100) : 0,
        color: tag.color || "#8b5cf6"
      })),
      recentActivity: recentNotes.map(note => ({
        id: note.id,
        type: "edited",
        noteTitle: note.title,
        noteId: note.id,
        timestamp: note.updatedAt.toISOString(),
        description: `Edited note "${note.title}"`
      })),
    };
  }

  async getAIUsageStats(userId: string) {
    const usageByFeature = await prisma.aIUsage.groupBy({
      by: ['feature'],
      where: { userId },
      _count: { id: true },
      _sum: { totalTokens: true, latencyMs: true },
    });

    const totalUsage = await prisma.aIUsage.count({ where: { userId } });
    const totalTokens = await prisma.aIUsage.aggregate({
      where: { userId },
      _sum: { totalTokens: true },
    });

    return {
      totalRequests: totalUsage,
      totalTokens: totalTokens._sum.totalTokens || 0,
      usageByFeature: usageByFeature.map(f => ({
        feature: f.feature,
        count: f._count.id,
        tokens: f._sum.totalTokens || 0,
        avgLatency: (f._sum.latencyMs || 0) / (f._count.id || 1)
      }))
    };
  }
}
