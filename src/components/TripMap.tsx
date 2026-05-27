import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface TripMapProps {
  currentLocation?: string;
  destination: string;
}

const TripMap = ({ currentLocation, destination }: TripMapProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initMap = async () => {
      try {
        console.log("Starting map initialization...");
        
        // Get API key from edge function
        const { data, error } = await supabase.functions.invoke('get-maps-config');
        
        console.log("Edge function response:", { data, error });
        
        if (error) {
          console.error("Edge function error:", error);
          throw new Error(error.message || "Failed to load map configuration");
        }
        
        if (!data?.apiKey) {
          console.error("No API key in response:", data);
          throw new Error("Google Maps API key not found");
        }

        console.log("API key received, loading Google Maps script...");

        // Load Google Maps script
        if (!window.google) {
          const script = document.createElement('script');
          script.src = `https://maps.googleapis.com/maps/api/js?key=${data.apiKey}`;
          script.async = true;
          script.defer = true;
          
          script.onerror = () => {
            console.error("Failed to load Google Maps script");
            throw new Error("Failed to load Google Maps");
          };
          
          document.head.appendChild(script);
          
          await new Promise((resolve, reject) => {
            script.onload = () => {
              console.log("Google Maps script loaded successfully");
              resolve(true);
            };
            setTimeout(() => reject(new Error("Script load timeout")), 10000);
          });
        }

        if (!mapRef.current || !window.google) {
          console.error("Map ref or Google Maps not available");
          return;
        }

        console.log("Initializing geocoder...");
        const geocoder = new window.google.maps.Geocoder();

        // Geocode destination
        console.log("Geocoding destination:", destination);
        geocoder.geocode({ address: destination }, (results: any, status: any) => {
          console.log("Geocode result:", { status, results });
          
          if (status !== window.google.maps.GeocoderStatus.OK || !results || !results[0]) {
            console.error("Geocoding failed:", status);
            toast({
              variant: "destructive",
              title: "Error",
              description: "Could not find destination on map",
            });
            setIsLoading(false);
            return;
          }

          const destLocation = results[0].geometry.location;
          console.log("Destination location:", destLocation);

          // Initialize map centered on destination
          const map = new window.google.maps.Map(mapRef.current!, {
            zoom: 10,
            center: destLocation,
          });

          // Add destination marker
          new window.google.maps.Marker({
            map,
            position: destLocation,
            title: destination,
            label: "📍",
          });

          console.log("Map initialized with destination marker");

          // If current location exists, add it and adjust bounds
          if (currentLocation) {
            console.log("Geocoding current location:", currentLocation);
            geocoder.geocode({ address: currentLocation }, (currentResults: any, currentStatus: any) => {
              if (currentStatus === window.google.maps.GeocoderStatus.OK && currentResults && currentResults[0]) {
                const currentPos = currentResults[0].geometry.location;
                console.log("Current location:", currentPos);
                
                new window.google.maps.Marker({
                  map,
                  position: currentPos,
                  title: "Current Location",
                  label: "🏠",
                });

                // Adjust bounds to show both markers
                const bounds = new window.google.maps.LatLngBounds();
                bounds.extend(currentPos);
                bounds.extend(destLocation);
                map.fitBounds(bounds);
                console.log("Added current location marker and adjusted bounds");
              }
              setIsLoading(false);
            });
          } else {
            console.log("No current location provided");
            setIsLoading(false);
          }
        });
      } catch (error: any) {
        console.error("Error loading map:", error);
        toast({
          variant: "destructive",
          title: "Map Error",
          description: error.message || "Failed to load map",
        });
        setIsLoading(false);
      }
    };

    initMap();
  }, [currentLocation, destination, toast]);

  return (
    <Card className="overflow-hidden">
      <div className="relative w-full h-[400px]">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-muted">
            <p className="text-muted-foreground">Loading map...</p>
          </div>
        )}
        <div ref={mapRef} className="w-full h-full" />
      </div>
    </Card>
  );
};

export default TripMap;
