import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Calendar, DollarSign, MapPin, Users } from "lucide-react";
import TripMap from "@/components/TripMap";

interface Trip {
  id: string;
  destination: string;
  budget: string;
  duration: string;
  travelers: string;
  start_date: string;
  itinerary: any;
  created_at: string;
}

const TripDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, isLoading: authLoading } = useAuth();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentLocation, setCurrentLocation] = useState<string>("");

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
      return;
    }

    fetchTrip();

    // Get current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
            );
            const data = await response.json();
            const location = data.address?.city || data.address?.town || data.address?.state || "";
            setCurrentLocation(location);
          } catch (error) {
            console.error("Error getting location:", error);
          }
        },
        (error) => {
          console.error("Geolocation error:", error);
        }
      );
    }
  }, [id, navigate]);

  const fetchTrip = async () => {
    try {
      const { data, error } = await supabase
        .from("trips")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      setTrip(data);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error loading trip",
        description: error.message,
      });
      navigate("/dashboard");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-lg">Loading trip details...</p>
      </div>
    );
  }

  if (!trip) return null;

  const itinerary = trip.itinerary;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-5xl">
          <Button
            variant="ghost"
            onClick={() => navigate("/dashboard")}
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>

          {/* Trip Header */}
          <Card className="p-8 mb-8 animate-fade-in">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-4xl font-bold mb-2">
                  <MapPin className="w-8 h-8 inline mr-2 text-primary" />
                  {trip.destination}
                </h1>
                <p className="text-muted-foreground">
                  Created on {new Date(trip.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-accent" />
                <div>
                  <p className="text-sm text-muted-foreground">Start Date</p>
                  <p className="font-semibold">{new Date(trip.start_date).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-secondary" />
                <div>
                  <p className="text-sm text-muted-foreground">Budget</p>
                  <p className="font-semibold">{trip.budget}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Travelers</p>
                  <p className="font-semibold">{trip.travelers}</p>
                </div>
              </div>
            </div>
          </Card>

          {/* Map */}
          <div className="mb-8 animate-fade-in">
            <h2 className="text-2xl font-bold mb-4">Location Map</h2>
            <TripMap currentLocation={currentLocation} destination={trip.destination} />
          </div>

          {/* Itinerary Details */}
          <Card className="p-8 md:p-12 bg-card/50 backdrop-blur shadow-glow animate-scale-in">
            <h2 className="text-3xl font-bold mb-6">
              Your <span className="bg-gradient-primary bg-clip-text text-transparent">Itinerary</span>
            </h2>

            {/* Summary */}
            {itinerary?.summary && (
              <div className="mb-8">
                <p className="text-lg mb-4">{itinerary.summary}</p>
                <div className="grid md:grid-cols-2 gap-4">
                  {itinerary.estimatedCost && (
                    <div className="p-4 bg-primary/10 rounded-lg">
                      <p className="text-sm text-muted-foreground">Estimated Cost</p>
                      <p className="text-xl font-bold">{itinerary.estimatedCost}</p>
                    </div>
                  )}
                  {itinerary.bestTimeToVisit && (
                    <div className="p-4 bg-secondary/10 rounded-lg">
                      <p className="text-sm text-muted-foreground">Best Time</p>
                      <p className="text-xl font-bold">{itinerary.bestTimeToVisit}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Highlights */}
            {itinerary?.highlights && (
              <div className="mb-8">
                <h3 className="text-2xl font-bold mb-4">Highlights</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  {itinerary.highlights.map((highlight: string, idx: number) => (
                    <Card key={idx} className="p-4 bg-gradient-primary text-primary-foreground">
                      <p>{highlight}</p>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Daily Itinerary */}
            {itinerary?.dailyItinerary && (
              <div className="mb-8">
                <h3 className="text-2xl font-bold mb-4">Daily Itinerary</h3>
                <div className="space-y-6">
                  {itinerary.dailyItinerary.map((day: any, idx: number) => (
                    <Card key={idx} className="p-6">
                      <h4 className="text-xl font-bold mb-4">
                        Day {day.day}: {day.title}
                      </h4>
                      <div className="space-y-4">
                        {day.activities.map((activity: any, actIdx: number) => (
                          <div key={actIdx} className="border-l-2 border-primary pl-4">
                            <div className="flex justify-between items-start mb-2">
                              <p className="font-semibold">{activity.time}</p>
                              <span className="text-sm text-muted-foreground">{activity.estimatedCost}</span>
                            </div>
                            <h5 className="font-bold mb-1">{activity.activity}</h5>
                            <p className="text-sm text-muted-foreground mb-1">{activity.location}</p>
                            <p className="text-sm">{activity.description}</p>
                          </div>
                        ))}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Accommodations & Restaurants */}
            <div className="grid md:grid-cols-2 gap-8 mb-8">
              {itinerary?.accommodations && (
                <div>
                  <h3 className="text-2xl font-bold mb-4">Accommodations</h3>
                  <div className="space-y-4">
                    {itinerary.accommodations.map((acc: any, idx: number) => (
                      <Card key={idx} className="p-4">
                        <h4 className="font-bold mb-2">{acc.name}</h4>
                        <p className="text-sm text-muted-foreground mb-1">{acc.type} • {acc.location}</p>
                        <p className="text-sm mb-2">{acc.description}</p>
                        <p className="text-sm font-semibold text-primary">{acc.priceRange}</p>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {itinerary?.restaurants && (
                <div>
                  <h3 className="text-2xl font-bold mb-4">Restaurants</h3>
                  <div className="space-y-4">
                    {itinerary.restaurants.map((rest: any, idx: number) => (
                      <Card key={idx} className="p-4">
                        <h4 className="font-bold mb-2">{rest.name}</h4>
                        <p className="text-sm text-muted-foreground mb-1">{rest.cuisine} • {rest.location}</p>
                        <p className="text-sm mb-2">Must try: {rest.mustTry}</p>
                        <p className="text-sm font-semibold text-primary">{rest.priceRange}</p>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Travel Tips & Packing List */}
            <div className="grid md:grid-cols-2 gap-8">
              {itinerary?.travelTips && (
                <div>
                  <h3 className="text-2xl font-bold mb-4">Travel Tips</h3>
                  <ul className="space-y-2">
                    {itinerary.travelTips.map((tip: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {itinerary?.packingList && (
                <div>
                  <h3 className="text-2xl font-bold mb-4">Packing List</h3>
                  <ul className="space-y-2">
                    {itinerary.packingList.map((item: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default TripDetails;
