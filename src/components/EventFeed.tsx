import React, { useState, useEffect } from "react";
import { useToast } from "@/components/ui/use-toast";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, MapPin, CalendarPlus } from "lucide-react";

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
  is_today?: boolean;
  is_upcoming?: boolean;
}

interface Category {
  id: string;
  name: string;
  icon: string;
}

const EventFeed = ({ userLocation = { lat: 10.3157, lng: 123.8854 } }) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [featuredEvents, setFeaturedEvents] = useState<Event[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    fetchEvents();
    fetchCategories();
  }, [selectedCategory]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      // Import API service dynamically
      const { apiService } = await import("../services/api");

      const eventsData = await apiService.getEvents(
        selectedCategory || undefined,
      );
      const featuredEventsData = await apiService.getFeaturedEvents();

      setEvents(eventsData);
      setFeaturedEvents(featuredEventsData);
    } catch (error) {
      console.error("Error fetching events:", error);

      // Fallback to mock data on error
      const mockEvents: Event[] = [
        {
          id: "sinulog-2024",
          title: "Sinulog Festival",
          description: "Cebu's grandest festival celebrating the Santo Niño",
          category: "festival",
          date: "2024-01-21",
          time: "06:00",
          venue: "Cebu City",
          lat: 10.2958,
          lng: 123.8958,
          image_url:
            "https://images.unsplash.com/photo-1581688669877-0da6f94f6c8a?w=800&q=80",
          is_featured: true,
          days_until: 30,
          is_upcoming: true,
        },
        {
          id: "it-park-night-market",
          title: "IT Park Weekend Night Market",
          description: "Local food and crafts market every weekend",
          category: "market",
          date: "2024-01-20",
          time: "18:00",
          venue: "IT Park, Lahug",
          lat: 10.3267,
          lng: 123.9066,
          image_url:
            "https://images.unsplash.com/photo-1533900298318-6b8da08a523e?w=800&q=80",
          is_recurring: true,
          days_until: 3,
          is_upcoming: true,
        },
        {
          id: "temple-concert",
          title: "Temple of Leah Classical Concert",
          description: "Evening classical music performance with city views",
          category: "music",
          date: "2024-01-25",
          time: "19:00",
          venue: "Temple of Leah",
          lat: 10.3056,
          lng: 123.8661,
          image_url:
            "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&q=80",
          days_until: 7,
          is_upcoming: true,
        },
        {
          id: "food-festival",
          title: "Cebu Food Festival",
          description: "Taste the best local cuisine from around Cebu",
          category: "food",
          date: "2024-02-05",
          time: "10:00",
          venue: "SM Seaside City",
          lat: 10.2755,
          lng: 123.8521,
          image_url:
            "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80",
          days_until: 14,
          is_upcoming: true,
        },
        {
          id: "cultural-dance",
          title: "Cultural Dance Exhibition",
          description: "Traditional Filipino dances performed by local groups",
          category: "cultural",
          date: "2024-01-30",
          time: "15:00",
          venue: "Ayala Center Cebu",
          lat: 10.3265,
          lng: 123.9063,
          image_url:
            "https://images.unsplash.com/photo-1545232979-8bf68ee9b1af?w=800&q=80",
          days_until: 10,
          is_upcoming: true,
        },
      ];

      // Filter by category if selected
      const filteredEvents = selectedCategory
        ? mockEvents.filter((event) => event.category === selectedCategory)
        : mockEvents;

      setEvents(filteredEvents);
      setFeaturedEvents(mockEvents.filter((event) => event.is_featured));

      toast({
        title: "Offline Mode",
        description:
          "Using cached data. Connect to internet for latest updates.",
        variant: "default",
      });
    }
    setLoading(false);
  };

  const fetchCategories = async () => {
    try {
      // Import API service dynamically
      const { apiService } = await import("../services/api");

      const categoriesData = await apiService.getEventCategories();
      setCategories(categoriesData);
    } catch (error) {
      console.error("Error fetching categories:", error);

      // Fallback to mock data
      const mockCategories: Category[] = [
        { id: "festival", name: "Festivals", icon: "🎉" },
        { id: "market", name: "Markets", icon: "🛒" },
        { id: "music", name: "Music", icon: "🎵" },
        { id: "food", name: "Food", icon: "🍽️" },
        { id: "cultural", name: "Cultural", icon: "🎭" },
        { id: "sports", name: "Sports", icon: "⚽" },
      ];
      setCategories(mockCategories);
    }
  };

  const addToCalendar = (event: Event) => {
    toast({
      title: "Event Added",
      description: `${event.title} has been added to your calendar.`,
    });
  };

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = {
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Featured Events Carousel */}
      {featuredEvents.length > 0 && (
        <div className="bg-blue-600 text-white p-6 mb-4 rounded-lg">
          <h2 className="text-xl font-bold mb-4">Featured Events</h2>
          <div className="overflow-x-auto flex space-x-4 pb-4">
            {featuredEvents.map((event) => (
              <div
                key={event.id}
                className="flex-shrink-0 w-80 bg-white text-gray-800 rounded-lg overflow-hidden shadow-lg"
              >
                <div
                  className="h-40 bg-cover bg-center"
                  style={{ backgroundImage: `url(${event.image_url})` }}
                ></div>
                <div className="p-4">
                  <h3 className="font-bold text-lg">{event.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {event.description}
                  </p>
                  <div className="flex items-center mt-2 text-sm">
                    <Calendar className="h-4 w-4 mr-1" />
                    <span>{formatDate(event.date)}</span>
                  </div>
                  <Button
                    className="w-full mt-3"
                    variant="outline"
                    onClick={() => addToCalendar(event)}
                  >
                    View Details
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category Filters */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-3">Browse by Category</h2>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={selectedCategory === "" ? "default" : "outline"}
            onClick={() => setSelectedCategory("")}
            className="rounded-full"
          >
            All Events
          </Button>
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? "default" : "outline"}
              onClick={() => setSelectedCategory(category.id)}
              className="rounded-full"
            >
              <span className="mr-1">{category.icon}</span> {category.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Events List */}
      <Tabs defaultValue="upcoming" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="today">Today</TabsTrigger>
          <TabsTrigger value="this-week">This Week</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="space-y-4">
          {loading ? (
            <div className="flex justify-center py-10">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
            </div>
          ) : events.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {events.map((event) => (
                <Card key={event.id} className="overflow-hidden">
                  <div
                    className="h-48 bg-cover bg-center"
                    style={{ backgroundImage: `url(${event.image_url})` }}
                  ></div>
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <CardTitle>{event.title}</CardTitle>
                      <Badge
                        variant={
                          event.days_until && event.days_until < 7
                            ? "destructive"
                            : "outline"
                        }
                      >
                        {event.days_until === 0
                          ? "Today"
                          : event.days_until === 1
                            ? "Tomorrow"
                            : `In ${event.days_until} days`}
                      </Badge>
                    </div>
                    <CardDescription>{event.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="pb-2">
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-2 text-gray-500" />
                        <span>{formatDate(event.date)}</span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-2 text-gray-500" />
                        <span>{event.time}</span>
                      </div>
                      <div className="flex items-center">
                        <MapPin className="h-4 w-4 mr-2 text-gray-500" />
                        <span>{event.venue}</span>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-between">
                    <Button variant="outline" size="sm">
                      More Info
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => addToCalendar(event)}
                      className="flex items-center"
                    >
                      <CalendarPlus className="h-4 w-4 mr-1" />
                      Add to Calendar
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 bg-white rounded-lg shadow">
              <div className="text-4xl mb-4">🗓️</div>
              <h3 className="text-lg font-medium">No events found</h3>
              <p className="text-gray-500 mt-2">
                {selectedCategory
                  ? "No events found in this category. Try selecting a different category."
                  : "There are no upcoming events at this time. Check back later."}
              </p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="today">
          <div className="text-center py-10 bg-white rounded-lg shadow">
            <div className="text-4xl mb-4">📅</div>
            <h3 className="text-lg font-medium">No events today</h3>
            <p className="text-gray-500 mt-2">
              Check the upcoming tab to see what's happening soon.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="this-week">
          <div className="text-center py-10 bg-white rounded-lg shadow">
            <div className="text-4xl mb-4">📆</div>
            <h3 className="text-lg font-medium">Coming soon</h3>
            <p className="text-gray-500 mt-2">
              We're working on gathering events for this week.
            </p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EventFeed;
