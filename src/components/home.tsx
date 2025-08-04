import React, { useState, useEffect } from "react";
import { Globe, MapPin, Calendar, MessageSquare } from "lucide-react";
import VoiceChat from "./VoiceChat";
import LocationFinder from "./LocationFinder";
import EventFeed from "./EventFeed";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { useTourismData } from "../hooks/useTourismData";

const TourismGuide = ({ userLocation = null }) => {
  const { tourismData, loading, error } = useTourismData();

  if (loading) {
    return (
      <div className="flex flex-col h-[calc(100vh-160px)] bg-white items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500 mb-4"></div>
        <p className="text-gray-600">Loading tourism information...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-160px)] bg-white">
      <div className="p-4">
        <h2 className="text-2xl font-bold mb-4">Cebu Tourism Guide</h2>
        <p className="text-gray-600 mb-6">
          Discover the best attractions, local cuisine, and cultural experiences
          in Cebu.
        </p>

        {error && (
          <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg mb-4">
            <p className="text-yellow-800 text-sm">
              ⚠️ Using offline data. Connect to internet for latest information.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-semibold text-lg mb-2">Popular Attractions</h3>
            <ul className="space-y-2">
              {tourismData.attractions.map((attraction, index) => (
                <li key={index} className="flex items-center gap-2">
                  <span className="text-blue-500">{attraction.icon}</span>
                  <span>{attraction.name}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="font-semibold text-lg mb-2">Local Cuisine</h3>
            <ul className="space-y-2">
              {tourismData.cuisine.map((dish, index) => (
                <li key={index} className="flex items-center gap-2">
                  <span className="text-green-500">{dish.icon}</span>
                  <span>{dish.name}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-yellow-50 p-4 rounded-lg mb-6">
          <h3 className="font-semibold text-lg mb-2">Travel Tips</h3>
          <ul className="space-y-2">
            {tourismData.tips.map((tipItem, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-yellow-600">💡</span>
                <span>{tipItem.tip}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-purple-50 p-4 rounded-lg">
          <h3 className="font-semibold text-lg mb-2">Cultural Experiences</h3>
          <p className="mb-2">Don't miss these cultural highlights:</p>
          <div className="grid grid-cols-2 gap-2">
            {tourismData.cultural_experiences.map((experience, index) => (
              <div key={index} className="bg-white p-3 rounded border">
                <p className="font-medium">{experience.title}</p>
                <p className="text-sm text-gray-600">
                  {experience.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const Home = () => {
  const [currentView, setCurrentView] = useState("chat");
  const [userLocation, setUserLocation] = useState(null);
  const [currentLanguage, setCurrentLanguage] = useState("en");

  useEffect(() => {
    // Register service worker for PWA functionality
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("/sw.js").catch((error) => {
          console.log("Service worker registration failed:", error);
        });
      });
    }

    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => console.log("Location error:", error),
      );
    }
  }, []);

  const handleLanguageChange = (value) => {
    setCurrentLanguage(value);
    // In a real app, this would trigger language change throughout the app
  };

  const navigation = [
    { id: "chat", label: "Chat", icon: <MessageSquare className="h-5 w-5" /> },
    { id: "location", label: "Location", icon: <MapPin className="h-5 w-5" /> },
    { id: "tourism", label: "Tourism", icon: <Globe className="h-5 w-5" /> },
    { id: "events", label: "Events", icon: <Calendar className="h-5 w-5" /> },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-blue-600 text-white p-4 shadow-md">
        <div className="flex justify-between items-center max-w-7xl mx-auto">
          <h1 className="text-xl font-bold">Cebu AI Tourism Guide</h1>
          <div className="flex items-center space-x-2">
            <Select
              value={currentLanguage}
              onValueChange={handleLanguageChange}
            >
              <SelectTrigger className="w-[90px] bg-blue-500 text-white border-blue-400">
                <SelectValue placeholder="Language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="fil">Filipino</SelectItem>
                <SelectItem value="ceb">Cebuano</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4">
        <Tabs
          defaultValue="chat"
          value={currentView}
          onValueChange={setCurrentView}
          className="w-full"
        >
          <TabsContent value="chat" className="mt-0">
            <VoiceChat userLocation={userLocation} />
          </TabsContent>
          <TabsContent value="location" className="mt-0">
            <LocationFinder userLocation={userLocation} />
          </TabsContent>
          <TabsContent value="tourism" className="mt-0">
            <TourismGuide userLocation={userLocation} />
          </TabsContent>
          <TabsContent value="events" className="mt-0">
            <EventFeed userLocation={userLocation} />
          </TabsContent>
        </Tabs>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg">
        <div className="flex justify-around max-w-7xl mx-auto">
          {navigation.map((item) => (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={`flex flex-col items-center p-3 ${currentView === item.id ? "text-blue-600" : "text-gray-600"}`}
            >
              <span
                className={`${currentView === item.id ? "text-blue-600" : "text-gray-500"}`}
              >
                {item.icon}
              </span>
              <span className="text-xs mt-1">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
};

export default Home;
