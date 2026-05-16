import { apiClient } from "@/lib/api-client";
import type { Note, CreateNoteInput, UpdateNoteInput, ApiResponse, PaginatedResponse, Tag } from "@/types";

export const notesService = {
  async getNotes(page = 1, limit = 20, filters: any = {}): Promise<PaginatedResponse<Note>> {
    const response = await apiClient.get("/notes", {
      params: { page, limit, ...filters },
    });
    
    const { data: notes, meta } = (response as any);
    
    return {
      data: (notes || []).map((n: any) => this.mapNote(n)),
      total: meta?.total || 0,
      page: meta?.page || page,
      limit: meta?.limit || limit,
      hasMore: meta?.hasNextPage || false,
    };
  },

  async getNoteById(id: string): Promise<ApiResponse<Note>> {
    const response = await apiClient.get(`/notes/${id}`);
    const { data: note } = (response as any);
    return {
      ...response,
      data: this.mapNote(note),
    } as any;
  },

  async createNote(input: CreateNoteInput): Promise<ApiResponse<Note>> {
    const response = await apiClient.post("/notes", {
      title: input.title,
      content: input.content,
      visibility: input.visibility?.toUpperCase() || "PRIVATE",
      tags: input.tags || [],
      isFavorited: input.isFavorite,
      isPinned: input.isPinned,
    });
    
    const { data: note } = (response as any);
    return {
      ...response,
      data: this.mapNote(note),
    } as any;
  },

  async updateNote(id: string, input: UpdateNoteInput): Promise<ApiResponse<Note>> {
    const payload: any = { ...input };
    
    if (input.visibility) payload.visibility = input.visibility.toUpperCase();
    if (input.status) {
      payload.status = input.status === "active" ? "PUBLISHED" : input.status.toUpperCase();
    }
    if (input.isFavorite !== undefined) {
      payload.isFavorited = input.isFavorite;
      delete payload.isFavorite;
    }

    const response = await apiClient.patch(`/notes/${id}`, payload);
    
    const { data: note } = (response as any);
    return {
      ...response,
      data: this.mapNote(note),
    } as any;
  },

  async deleteNote(id: string): Promise<ApiResponse<null>> {
    return apiClient.delete(`/notes/${id}`) as any;
  },

  async shareNote(id: string): Promise<ApiResponse<{ shareId: string; shareUrl: string }>> {
    const response = await apiClient.post(`/notes/${id}/share`, {
      isPublic: true,
      canEdit: false,
    });
    
    const { data: sharedNote } = (response as any);
    return {
      ...response,
      data: { 
        shareId: sharedNote.shareToken, 
        shareUrl: `/share/${sharedNote.shareToken}` 
      },
    } as any;
  },

  async getSharedNote(shareId: string): Promise<ApiResponse<Note>> {
    const response = await apiClient.get(`/notes/public/${shareId}`);
    return {
      ...response,
      data: this.mapNote((response as any).data.note),
    } as any;
  },

  async getTags(): Promise<ApiResponse<Tag[]>> {
    // Backend needs a tags endpoint or we get them from notes
    // For now, let's assume there's a tags endpoint or we use a mock for tags
    const response = await apiClient.get("/notes/tags");
    return response as any;
  },

  // Helper to map backend note to frontend note type
  mapNote(note: any): Note {
    return {
      id: note.id,
      title: note.title,
      content: note.content,
      excerpt: note.contentText?.substring(0, 150) || "",
      tags: note.tags?.map((t: any) => ({
        id: t.id,
        name: t.name,
        color: t.color || "#8b5cf6",
      })) || [],
      isPinned: note.isPinned,
      isFavorite: note.isFavorited,
      status: note.status === "PUBLISHED" || note.status === "DRAFT" ? "active" : note.status.toLowerCase(),
      visibility: note.visibility.toLowerCase(),
      shareId: note.sharedNotes?.[0]?.shareToken,
      shareUrl: note.sharedNotes?.[0] ? `/share/${note.sharedNotes[0].shareToken}` : undefined,
      wordCount: note.wordCount || 0,
      readTime: note.readTime || 0,
      aiSummary: note.summary,
      userId: note.userId,
      createdAt: note.createdAt,
      updatedAt: note.updatedAt,
    };
  }
};
