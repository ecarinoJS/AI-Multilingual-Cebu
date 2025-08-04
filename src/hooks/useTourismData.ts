import { useState, useEffect } from "react";

interface TourismData {
  attractions: Array<{ name: string; icon: string }>;
  cuisine: Array<{ name: string; icon: string }>;
  tips: Array<{ tip: string }>;
  cultural_experiences: Array<{ title: string; description: string }>;
}

const defaultTourismData: TourismData = {
  attractions: [
    { name: "Magellan's Cross", icon: "🏛️" },
    { name: "Temple of Leah", icon: "🏰" },
    { name: "Sirao Flower Garden", icon: "🌸" },
    { name: "Yap-Sandiego Ancestral House", icon: "🏠" },
  ],
  cuisine: [
    { name: "Lechon Cebu", icon: "🍖" },
    { name: "Sutukil (Seafood)", icon: "🦪" },
    { name: "Pochero", icon: "🍲" },
    { name: "Otap & Dried Mangoes", icon: "🍮" },
  ],
  tips: [
    {
      tip: "Best time to visit is from December to May during the dry season.",
    },
    {
      tip: "Jeepneys and taxis are common modes of transportation around the city.",
    },
    { tip: "Learn basic Cebuano phrases to connect with locals." },
  ],
  cultural_experiences: [
    {
      title: "Sinulog Festival",
      description: "January celebration honoring Santo Niño",
    },
    {
      title: "Island Hopping",
      description: "Explore nearby islands and marine sanctuaries",
    },
  ],
};

export const useTourismData = () => {
  const [tourismData, setTourismData] =
    useState<TourismData>(defaultTourismData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTourismData = async () => {
      setLoading(true);
      setError(null);

      try {
        // Import API service dynamically
        const { apiService } = await import("../services/api");

        const data = await apiService.getTourismData();
        setTourismData(data);
      } catch (err) {
        console.error("Error fetching tourism data:", err);
        setError("Failed to load tourism data");
        // Keep using default data on error
      } finally {
        setLoading(false);
      }
    };

    fetchTourismData();
  }, []);

  return { tourismData, loading, error };
};
