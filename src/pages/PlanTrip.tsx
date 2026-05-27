import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, MapPin, DollarSign, Calendar, Users, Heart } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

const PlanTrip = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useAuth();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedItinerary, setGeneratedItinerary] = useState<any>(null);
  const [formData, setFormData] = useState({
    destination: "",
    budget: "",
    duration: "",
    travelers: "",
    interests: "",
    startDate: "",
  });
  const [currentLocation, setCurrentLocation] = useState<string>("");
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      toast({
        title: "Authentication required",
        description: "Please log in to generate trip itineraries.",
      });
      navigate("/auth");
    }
  }, [user, authLoading, navigate, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setGeneratedItinerary(null);

    try {
      const { data, error } = await supabase.functions.invoke('generate-trip', {
        body: {
          destination: formData.destination,
          budget: formData.budget,
          duration: formData.duration,
          travelers: formData.travelers,
          interests: formData.interests,
          startDate: formData.startDate,
        },
      });

      if (error) throw error;

      setGeneratedItinerary(data.itinerary);
      
      // Save to database
      const { error: saveError } = await supabase.from('trips').insert({
        user_id: user?.id,
        destination: formData.destination,
        budget: formData.budget,
        duration: formData.duration,
        travelers: formData.travelers,
        interests: formData.interests,
        start_date: formData.startDate,
        itinerary: data.itinerary,
      });

      if (saveError) throw saveError;

      toast({
        title: "Trip Generated!",
        description: "Your personalized itinerary is ready. Scroll down to view.",
      });
    } catch (error: any) {
      console.error('Error generating trip:', error);
      toast({
        variant: "destructive",
        title: "Generation failed",
        description: error.message || "Failed to generate trip. Please try again.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const getCurrentLocation = async () => {
    setIsGettingLocation(true);
    try {
      if (!navigator.geolocation) {
        toast({
          variant: "destructive",
          title: "Geolocation not supported",
          description: "Your browser doesn't support geolocation.",
        });
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          
          // Reverse geocoding using OpenStreetMap Nominatim
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
            );
            const data = await response.json();
            const location = data.address?.city || data.address?.town || data.address?.state || "Unknown location";
            setCurrentLocation(location);
            
            toast({
              title: "Location detected",
              description: `Your current location: ${location}`,
            });
          } catch (error) {
            toast({
              variant: "destructive",
              title: "Error getting location name",
              description: "Could not determine your location name.",
            });
          }
          setIsGettingLocation(false);
        },
        (error) => {
          toast({
            variant: "destructive",
            title: "Location access denied",
            description: "Please enable location access to use this feature.",
          });
          setIsGettingLocation(false);
        }
      );
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to get your location.",
      });
      setIsGettingLocation(false);
    }
  };

  const interests = [
    { icon: Heart, label: "Relaxation", color: "text-pink-500" },
    { icon: MapPin, label: "Adventure", color: "text-blue-500" },
    { icon: Users, label: "Culture", color: "text-purple-500" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-5xl">
          {/* Hero */}
          <div className="text-center mb-12 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-6">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-medium">AI-Powered Trip Planning</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              Plan Your Perfect{" "}
              <span className="bg-gradient-primary bg-clip-text text-transparent">
                Adventure
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Tell us about your dream trip, and our AI will create a personalized itinerary just for you.
            </p>
          </div>

          {/* Trip Planner Form */}
          <Card className="p-8 md:p-12 bg-card/50 backdrop-blur shadow-glow animate-scale-in">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Current Location */}
              {currentLocation && (
                <div className="p-4 bg-primary/10 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Your Current Location</p>
                  <p className="font-semibold">{currentLocation}</p>
                </div>
              )}

              {/* Destination */}
              <div className="space-y-2">
                <Label htmlFor="destination" className="flex items-center justify-between text-lg">
                  <span className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-primary" />
                    Where do you want to go?
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={getCurrentLocation}
                    disabled={isGettingLocation}
                  >
                    {isGettingLocation ? "Getting location..." : "Use Current Location"}
                  </Button>
                </Label>
                <Input
                  id="destination"
                  name="destination"
                  value={formData.destination}
                  onChange={handleChange}
                  placeholder="e.g., Paris, Bali, Tokyo"
                  className="text-lg h-12"
                  required
                />
              </div>

              {/* Budget & Duration */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="budget" className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-secondary" />
                    Budget Range
                  </Label>
                  <Select
                    name="budget"
                    onValueChange={(value) =>
                      setFormData((prev) => ({ ...prev, budget: value }))
                    }
                  >
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Select your budget" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="budget">Budget ($500-$1500)</SelectItem>
                      <SelectItem value="moderate">Moderate ($1500-$3000)</SelectItem>
                      <SelectItem value="luxury">Luxury ($3000+)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="duration" className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-accent" />
                    Trip Duration
                  </Label>
                  <Select
                    name="duration"
                    onValueChange={(value) =>
                      setFormData((prev) => ({ ...prev, duration: value }))
                    }
                  >
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="How long?" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="3-5">3-5 days</SelectItem>
                      <SelectItem value="6-10">6-10 days</SelectItem>
                      <SelectItem value="11-14">11-14 days</SelectItem>
                      <SelectItem value="15+">15+ days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Travel Dates & Travelers */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input
                    id="startDate"
                    name="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={handleChange}
                    className="h-12"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="travelers" className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-primary" />
                    Number of Travelers
                  </Label>
                  <Select
                    name="travelers"
                    onValueChange={(value) =>
                      setFormData((prev) => ({ ...prev, travelers: value }))
                    }
                  >
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Select travelers" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Solo</SelectItem>
                      <SelectItem value="2">Couple</SelectItem>
                      <SelectItem value="3-5">Small Group (3-5)</SelectItem>
                      <SelectItem value="6+">Large Group (6+)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Interests */}
              <div className="space-y-4">
                <Label className="text-lg">Travel Style & Interests</Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {interests.map((interest) => (
                    <Card
                      key={interest.label}
                      className="p-4 cursor-pointer hover:shadow-glow hover:border-primary transition-all duration-300"
                    >
                      <div className="flex items-center gap-3">
                        <interest.icon className={`w-6 h-6 ${interest.color}`} />
                        <span className="font-medium">{interest.label}</span>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Additional Preferences */}
              <div className="space-y-2">
                <Label htmlFor="interests">Additional Preferences (Optional)</Label>
                <Textarea
                  id="interests"
                  name="interests"
                  value={formData.interests}
                  onChange={handleChange}
                  placeholder="Tell us more about what you'd like to experience... (e.g., local cuisine, outdoor activities, historical sites)"
                  rows={4}
                />
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                size="lg"
                className="w-full bg-gradient-primary hover:opacity-90 shadow-glow text-lg h-14"
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <>
                    <Sparkles className="w-5 h-5 mr-2 animate-spin" />
                    Generating Your Perfect Trip...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Generate AI Itinerary
                  </>
                )}
              </Button>
            </form>
          </Card>

          {/* Generated Itinerary */}
          {generatedItinerary && (
            <Card className="p-8 md:p-12 bg-card/50 backdrop-blur shadow-glow animate-scale-in mt-12">
              <h2 className="text-3xl font-bold mb-6">
                Your <span className="bg-gradient-primary bg-clip-text text-transparent">Personalized Itinerary</span>
              </h2>

              {/* Summary */}
              <div className="mb-8">
                <p className="text-lg mb-4">{generatedItinerary.summary}</p>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="p-4 bg-primary/10 rounded-lg">
                    <p className="text-sm text-muted-foreground">Estimated Cost</p>
                    <p className="text-xl font-bold">{generatedItinerary.estimatedCost}</p>
                  </div>
                  <div className="p-4 bg-secondary/10 rounded-lg">
                    <p className="text-sm text-muted-foreground">Best Time</p>
                    <p className="text-xl font-bold">{generatedItinerary.bestTimeToVisit}</p>
                  </div>
                </div>
              </div>

              {/* Highlights */}
              {generatedItinerary.highlights && (
                <div className="mb-8">
                  <h3 className="text-2xl font-bold mb-4">Highlights</h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    {generatedItinerary.highlights.map((highlight: string, idx: number) => (
                      <Card key={idx} className="p-4 bg-gradient-primary text-primary-foreground">
                        <p>{highlight}</p>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Daily Itinerary */}
              <div className="mb-8">
                <h3 className="text-2xl font-bold mb-4">Daily Itinerary</h3>
                <div className="space-y-6">
                  {generatedItinerary.dailyItinerary?.map((day: any, idx: number) => (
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

              {/* Accommodations & Restaurants in Grid */}
              <div className="grid md:grid-cols-2 gap-8 mb-8">
                {/* Accommodations */}
                {generatedItinerary.accommodations && (
                  <div>
                    <h3 className="text-2xl font-bold mb-4">Accommodations</h3>
                    <div className="space-y-4">
                      {generatedItinerary.accommodations.map((acc: any, idx: number) => (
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

                {/* Restaurants */}
                {generatedItinerary.restaurants && (
                  <div>
                    <h3 className="text-2xl font-bold mb-4">Restaurants</h3>
                    <div className="space-y-4">
                      {generatedItinerary.restaurants.map((rest: any, idx: number) => (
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
                {generatedItinerary.travelTips && (
                  <div>
                    <h3 className="text-2xl font-bold mb-4">Travel Tips</h3>
                    <ul className="space-y-2">
                      {generatedItinerary.travelTips.map((tip: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-primary mt-1">•</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {generatedItinerary.packingList && (
                  <div>
                    <h3 className="text-2xl font-bold mb-4">Packing List</h3>
                    <ul className="space-y-2">
                      {generatedItinerary.packingList.map((item: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-primary mt-1">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="mt-8 flex gap-4">
                <Button
                  onClick={() => navigate("/dashboard")}
                  className="bg-gradient-primary"
                >
                  View All My Trips
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setGeneratedItinerary(null);
                    setFormData({
                      destination: "",
                      budget: "",
                      duration: "",
                      travelers: "",
                      interests: "",
                      startDate: "",
                    });
                  }}
                >
                  Plan Another Trip
                </Button>
              </div>
            </Card>
          )}

          {/* Info Cards */}
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            <Card className="p-6 bg-gradient-primary text-primary-foreground border-0 animate-fade-in">
              <div className="text-3xl font-bold mb-2">Instant</div>
              <p className="text-primary-foreground/90">Get your itinerary in seconds</p>
            </Card>
            <Card className="p-6 bg-gradient-secondary text-secondary-foreground border-0 animate-fade-in" style={{ animationDelay: "0.1s" }}>
              <div className="text-3xl font-bold mb-2">Personalized</div>
              <p className="text-secondary-foreground/90">Tailored to your preferences</p>
            </Card>
            <Card className="p-6 bg-gradient-primary text-primary-foreground border-0 animate-fade-in" style={{ animationDelay: "0.2s" }}>
              <div className="text-3xl font-bold mb-2">Flexible</div>
              <p className="text-primary-foreground/90">Edit and customize anytime</p>
            </Card>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default PlanTrip;
