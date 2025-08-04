// API service for communicating with Python backend
import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

interface ChatMessage {
  message: string;
  language?: string;
  location?: { lat: number; lng: number };
}

interface ChatResponse {
  response: string;
  language: string;
}

interface LocationQuery {
  lat: number;
  lng: number;
  type: "malls" | "tourism";
  radius?: number;
}

interface Mall {
  id: string;
  name: string;
  lat: number;
  lng: number;
  address: string;
  description: string;
  distance: number;
  opening_hours: Record<string, string>;
  facilities: string[];
}

interface TourismSpot {
  id: string;
  name: string;
  lat: number;
  lng: number;
  category: string;
  address: string;
  description: string;
  entrance_fee: string;
  best_time: string;
  tips?: string;
  distance: number;
}

interface Event {
  id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  time: string;
  venue: string;
  lat: number;
  lng: number;
  image_url: string;
  is_featured?: boolean;
  is_recurring?: boolean;
  days_until?: number;
}

class ApiService {
  private async request<T>(endpoint: string, options: any = {}): Promise<T> {
    try {
      const response = await apiClient.request({
        url: endpoint,
        ...options,
      });
      return response.data;
    } catch (error) {
      console.error("API request failed:", error);
      throw error;
    }
  }

  // Chat API
  async sendChatMessage(message: ChatMessage): Promise<ChatResponse> {
    return await this.request<ChatResponse>("/api/chat", {
      method: "POST",
      data: message,
    });
  }

  // Location API
  async getNearbyMalls(query: LocationQuery): Promise<Mall[]> {
    return await this.request<Mall[]>("/api/locations/malls", {
      method: "GET",
      params: {
        lat: query.lat,
        lng: query.lng,
        radius: query.radius || 10,
      },
    });
  }

  async getNearbyTourismSpots(query: LocationQuery): Promise<TourismSpot[]> {
    return await this.request<TourismSpot[]>("/api/locations/tourism", {
      method: "GET",
      params: {
        lat: query.lat,
        lng: query.lng,
        radius: query.radius || 10,
      },
    });
  }

  async calculateRoute(
    from: { lat: number; lng: number },
    to: { lat: number; lng: number },
  ) {
    return await this.request("/api/locations/route", {
      method: "POST",
      data: { from, to },
    });
  }

  // Events API
  async getEvents(category?: string): Promise<Event[]> {
    return await this.request<Event[]>("/api/events", {
      method: "GET",
      params: category ? { category } : {},
    });
  }

  async getFeaturedEvents(): Promise<Event[]> {
    return await this.request<Event[]>("/api/events/featured");
  }

  async getEventCategories(): Promise<
    { id: string; name: string; icon: string }[]
  > {
    return await this.request<{ id: string; name: string; icon: string }[]>(
      "/api/events/categories",
    );
  }

  // Tourism Guide API
  async getTourismData(): Promise<{
    attractions: Array<{ name: string; icon: string }>;
    cuisine: Array<{ name: string; icon: string }>;
    tips: Array<{ tip: string }>;
    cultural_experiences: Array<{ title: string; description: string }>;
  }> {
    return await this.request("/api/tourism/guide");
  }

  // Translation API
  async translateText(
    text: string,
    targetLanguage: string,
  ): Promise<{ translated_text: string }> {
    return await this.request("/api/translate", {
      method: "POST",
      data: { text, target_language: targetLanguage },
    });
  }
}

export const apiService = new ApiService();
export type {
  ChatMessage,
  ChatResponse,
  Mall,
  TourismSpot,
  Event,
  LocationQuery,
};
