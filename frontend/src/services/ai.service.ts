import { apiClient } from "@/lib/api-client";
import type { AIRequest, AIResponse, AIMessage, AIUsage, ApiResponse } from "@/types";

export const aiService = {
  async process(request: AIRequest): Promise<ApiResponse<AIResponse>> {
    let endpoint = "";
    const payload = {
      content: request.content,
      noteId: request.noteId,
      prompt: request.prompt,
    };

    switch (request.feature) {
      case "summary":
        endpoint = "/ai/summary";
        break;
      case "title":
        endpoint = "/ai/suggest-titles";
        break;
      case "action-items":
        endpoint = "/ai/action-items";
        break;
      case "enhance":
        endpoint = "/ai/improve-writing";
        break;
      default:
        endpoint = "/ai/improve-writing";
    }

    const response = await apiClient.post(endpoint, payload);
    const data = (response as any).data;

    return {
      ...response,
      data: {
        id: Math.random().toString(36).slice(2, 9),
        feature: request.feature,
        result: data.summary || data.titles || data.actionItems || data.improvedContent || data.result,
        tokensUsed: data.usage?.totalTokens || 0,
        createdAt: new Date().toISOString(),
      },
    } as any;
  },

  async generateSummary(request: AIRequest): Promise<ApiResponse<AIResponse>> {
    return this.process({ ...request, feature: "summary" });
  },

  async extractActionItems(request: AIRequest): Promise<ApiResponse<AIResponse>> {
    return this.process({ ...request, feature: "action-items" });
  },

  async suggestTitle(request: AIRequest): Promise<ApiResponse<AIResponse>> {
    return this.process({ ...request, feature: "title" });
  },

  async chat(messages: AIMessage[], noteId: string): Promise<ApiResponse<AIMessage>> {
    const lastMessage = messages[messages.length - 1];
    const response = await apiClient.post("/ai/chat", {
      noteId,
      content: lastMessage.content,
      history: messages.slice(0, -1),
    });
    return response as any;
  },

  async getChatHistory(noteId: string): Promise<ApiResponse<AIMessage[]>> {
    const response = await apiClient.get(`/ai/chat/${noteId}`);
    return response as any;
  },

  async sendChatMessage(noteId: string, content: string): Promise<ApiResponse<AIMessage>> {
    const response = await apiClient.post("/ai/chat", { noteId, content });
    return response as any;
  },

  async getUsage(): Promise<ApiResponse<AIUsage>> {
    const response = await apiClient.get("/ai/usage");
    return response as any;
  },
  
  async generateNote(prompt: string): Promise<ApiResponse<{ title: string; content: string }>> {
    const response = await apiClient.post("/ai/generate", { prompt });
    return response as any;
  },

  async getPromptSuggestions(): Promise<ApiResponse<string[]>> {
    return {
      data: [
        "Summarize this note",
        "Extract action items",
        "Suggest a better title",
        "Improve writing",
        "Fix grammar"
      ],
      message: "Prompts fetched",
      success: true,
      timestamp: new Date().toISOString()
    } as any;
  }
};
