import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  MapPin,
  Navigation,
  Info,
  Clock,
  DollarSign,
  Star,
} from "lucide-react";

interface LocationFinderProps {
  userLocation?: { lat: number; lng: number } | null;
}

interface Mall {
  id: string;
  name: string;
  lat: number;
  lng: number;
  address: string;
  description: string;
  distance?: number;
  opening_hours?: {
    monday: string;
    [key: string]: string;
  };
  facilities?: string[];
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
  distance?: number;
}

const LocationFinder = ({ userLocation = null }: LocationFinderProps) => {
  const [nearbyMalls, setNearbyMalls] = useState<Mall[]>([]);
  const [nearbyTourism, setNearbyTourism] = useState<TourismSpot[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("malls");

  // Mock data for development
  const mockMalls: Mall[] = [
    {
      id: "sm-city-cebu",
      name: "SM City Cebu",
      lat: 10.3181,
      lng: 123.9028,
      address: "Juan Luna Avenue, North Reclamation Area, Cebu City",
      description:
        "One of the largest malls in Cebu with diverse shopping and dining options.",
      distance: 1.2,
      opening_hours: {
        monday: "10:00-21:00",
        tuesday: "10:00-21:00",
        wednesday: "10:00-21:00",
        thursday: "10:00-21:00",
        friday: "10:00-21:00",
        saturday: "10:00-21:00",
        sunday: "10:00-21:00",
      },
      facilities: ["Cinema", "Food Court", "Department Store", "Supermarket"],
    },
    {
      id: "ayala-center-cebu",
      name: "Ayala Center Cebu",
      lat: 10.3265,
      lng: 123.9063,
      address: "Cardinal Rosales Avenue, Cebu Business Park, Cebu City",
      description:
        "Premium shopping destination in the heart of Cebu Business Park.",
      distance: 2.5,
      opening_hours: {
        monday: "10:00-21:00",
        tuesday: "10:00-21:00",
        wednesday: "10:00-21:00",
        thursday: "10:00-21:00",
        friday: "10:00-21:00",
        saturday: "10:00-21:00",
        sunday: "10:00-21:00",
      },
      facilities: [
        "Cinema",
        "Food Court",
        "Department Store",
        "Activity Center",
      ],
    },
    {
      id: "it-park",
      name: "IT Park Lahug",
      lat: 10.3267,
      lng: 123.9066,
      address: "Salinas Drive, Lahug, Cebu City",
      description:
        "Business and entertainment district with numerous dining options.",
      distance: 3.1,
      opening_hours: {
        monday: "24/7",
        tuesday: "24/7",
        wednesday: "24/7",
        thursday: "24/7",
        friday: "24/7",
        saturday: "24/7",
        sunday: "24/7",
      },
      facilities: ["Restaurants", "Bars", "Offices", "Parks"],
    },
  ];

  const mockTourismSpots: TourismSpot[] = [
    {
      id: "temple-of-leah",
      name: "Temple of Leah",
      lat: 10.3056,
      lng: 123.8661,
      category: "historical",
      address: "Cebu Transcentral Highway, Busay, Cebu City",
      description:
        "Roman-inspired temple offering panoramic views of Cebu City.",
      entrance_fee: "PHP 30-100",
      best_time: "Late afternoon for sunset views",
      tips: "Bring a jacket as it gets cool in the evening.",
      distance: 4.2,
    },
    {
      id: "magellan-cross",
      name: "Magellan's Cross",
      lat: 10.2936,
      lng: 123.8989,
      category: "historical",
      address: "Magallanes Street, Cebu City",
      description:
        "Historic cross planted by Portuguese explorer Ferdinand Magellan in 1521.",
      entrance_fee: "Free",
      best_time: "Morning to avoid crowds",
      tips: "Often combined with Basilica del Santo Niño visit.",
      distance: 1.8,
    },
    {
      id: "sirao-flower-garden",
      name: "Sirao Flower Garden",
      lat: 10.3342,
      lng: 123.8456,
      category: "nature",
      address: "Sirao, Cebu City",
      description:
        "Colorful flower garden known as 'Little Amsterdam' of Cebu.",
      entrance_fee: "PHP 40-60",
      best_time: "Early morning or late afternoon",
      tips: "Best visited during blooming season (December-February).",
      distance: 7.5,
    },
  ];

  useEffect(() => {
    if (userLocation) {
      fetchNearbyPlaces();
    } else {
      // Use mock data when no location is available
      setNearbyMalls(mockMalls);
      setNearbyTourism(mockTourismSpots);
    }
  }, [userLocation, activeTab]);

  const fetchNearbyPlaces = async () => {
    if (!userLocation) {
      // Use mock data when no location is available
      if (activeTab === "malls") {
        setNearbyMalls(mockMalls);
      } else {
        setNearbyTourism(mockTourismSpots);
      }
      return;
    }

    setLoading(true);
    try {
      // Import API service dynamically
      const { apiService } = await import("../services/api");

      if (activeTab === "malls") {
        const malls = await apiService.getNearbyMalls({
          lat: userLocation.lat,
          lng: userLocation.lng,
          type: "malls",
          radius: 10,
        });
        setNearbyMalls(malls);
      } else {
        const tourismSpots = await apiService.getNearbyTourismSpots({
          lat: userLocation.lat,
          lng: userLocation.lng,
          type: "tourism",
          radius: 10,
        });
        setNearbyTourism(tourismSpots);
      }
    } catch (error) {
      console.error("Error fetching nearby places:", error);
      // Fallback to mock data on error
      if (activeTab === "malls") {
        setNearbyMalls(mockMalls);
      } else {
        setNearbyTourism(mockTourismSpots);
      }
    }
    setLoading(false);
  };

  const calculateRoute = async (destination: Mall | TourismSpot) => {
    if (!userLocation) {
      alert("Location access required for route calculation");
      return;
    }

    try {
      // Import API service dynamically
      const { apiService } = await import("../services/api");

      const routeData = await apiService.calculateRoute(
        { lat: userLocation.lat, lng: userLocation.lng },
        { lat: destination.lat, lng: destination.lng },
      );

      alert(
        `Distance: ${routeData.distance}km, Estimated time: ${routeData.duration} minutes\nRoute: ${routeData.instructions || "Route calculated successfully"}`,
      );
    } catch (error) {
      console.error("Route calculation error:", error);
      // Fallback to simple calculation
      const distance = destination.distance || 0;
      const estimatedTimeMinutes = (distance / 30) * 60;
      alert(
        `Distance: ${distance.toFixed(1)}km, Estimated time: ${Math.round(estimatedTimeMinutes)} minutes (offline calculation)`,
      );
    }
  };

  if (!userLocation && navigator.geolocation) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-160px)] bg-white p-6 rounded-lg shadow-sm">
        <div className="text-gray-500 mb-4 text-6xl">
          <MapPin className="h-16 w-16 mx-auto text-blue-500" />
        </div>
        <h2 className="text-xl font-semibold mb-2">Location Access Required</h2>
        <p className="text-gray-600 text-center mb-6">
          Please enable location services to find nearby attractions and malls.
        </p>
        <Button
          onClick={() => window.location.reload()}
          className="bg-blue-600 hover:bg-blue-700"
        >
          Enable Location
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4 bg-white p-4 rounded-lg shadow-sm">
      {/* Tab Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="malls" className="flex items-center gap-2">
            <MapPin className="h-4 w-4" /> Malls
          </TabsTrigger>
          <TabsTrigger value="tourism" className="flex items-center gap-2">
            <Star className="h-4 w-4" /> Tourism
          </TabsTrigger>
        </TabsList>

        {/* Current Location */}
        <div className="bg-blue-50 p-4 rounded-lg mb-4">
          <div className="flex items-center space-x-2">
            <MapPin className="h-5 w-5 text-blue-500" />
            <div>
              <p className="font-medium text-blue-800">Your Location</p>
              <p className="text-sm text-blue-600">
                {userLocation
                  ? `${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}`
                  : "Using approximate location"}
              </p>
            </div>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-2 text-gray-600">Finding nearby places...</p>
          </div>
        )}

        {/* Results */}
        <TabsContent value="malls" className="space-y-3 mt-0">
          {!loading && nearbyMalls.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-gray-400 text-4xl mb-4">🏬</div>
              <p className="text-gray-600">No malls found nearby</p>
            </div>
          ) : (
            nearbyMalls.map((mall) => (
              <Card key={mall.id} className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800 text-lg">
                          {mall.name}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {mall.address}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          {mall.description}
                        </p>
                        <div className="flex items-center mt-2 space-x-4">
                          <span className="text-sm text-blue-600 flex items-center">
                            <MapPin className="h-3 w-3 mr-1" /> {mall.distance}
                            km away
                          </span>
                          <span className="text-sm text-green-600 flex items-center">
                            <Clock className="h-3 w-3 mr-1" />{" "}
                            {mall.opening_hours?.monday || "Check hours"}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {mall.facilities?.map((facility, index) => (
                            <Badge
                              key={index}
                              variant="secondary"
                              className="bg-gray-100 text-gray-600"
                            >
                              {facility}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2 mt-3">
                      <Button
                        onClick={() => calculateRoute(mall)}
                        size="sm"
                        className="flex items-center gap-1"
                      >
                        <Navigation className="h-3 w-3" /> Get Directions
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex items-center gap-1"
                      >
                        <Info className="h-3 w-3" /> More Info
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="tourism" className="space-y-3 mt-0">
          {!loading && nearbyTourism.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-gray-400 text-4xl mb-4">🏛️</div>
              <p className="text-gray-600">No tourism spots found nearby</p>
            </div>
          ) : (
            nearbyTourism.map((spot) => (
              <Card key={spot.id} className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-gray-800 text-lg">
                            {spot.name}
                          </h3>
                          <Badge className="capitalize bg-blue-100 text-blue-800 border-blue-200">
                            {spot.category}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          {spot.address}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          {spot.description}
                        </p>
                        <div className="flex items-center mt-2 space-x-4">
                          <span className="text-sm text-blue-600 flex items-center">
                            <MapPin className="h-3 w-3 mr-1" /> {spot.distance}
                            km away
                          </span>
                          <span className="text-sm text-green-600 flex items-center">
                            <DollarSign className="h-3 w-3 mr-1" />{" "}
                            {spot.entrance_fee}
                          </span>
                          <span className="text-sm text-amber-600 flex items-center">
                            <Clock className="h-3 w-3 mr-1" /> {spot.best_time}
                          </span>
                        </div>
                        {spot.tips && (
                          <div className="mt-2 bg-yellow-50 p-2 rounded text-sm">
                            <span className="text-yellow-600 font-medium">
                              Tip:{" "}
                            </span>
                            <span className="text-yellow-800">{spot.tips}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex space-x-2 mt-3">
                      <Button
                        onClick={() => calculateRoute(spot)}
                        size="sm"
                        className="flex items-center gap-1"
                      >
                        <Navigation className="h-3 w-3" /> Get Directions
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex items-center gap-1"
                      >
                        <Info className="h-3 w-3" /> More Info
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default LocationFinder;
