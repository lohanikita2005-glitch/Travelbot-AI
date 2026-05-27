import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { destination, budget, duration, travelers, interests, startDate } = await req.json();
    
    console.log('Generating trip for:', { destination, budget, duration, travelers });

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    const systemPrompt = `You are an expert travel planner AI. Generate detailed, personalized travel itineraries based on user preferences. 
Your response must be in JSON format with the following structure:
{
  "summary": "Brief overview of the trip",
  "highlights": ["highlight1", "highlight2", "highlight3"],
  "estimatedCost": "$X,XXX - $X,XXX",
  "bestTimeToVisit": "Month/Season",
  "dailyItinerary": [
    {
      "day": 1,
      "title": "Day title",
      "activities": [
        {
          "time": "Morning/Afternoon/Evening",
          "activity": "Activity name",
          "description": "Detailed description",
          "location": "Specific location",
          "estimatedCost": "$XX"
        }
      ]
    }
  ],
  "accommodations": [
    {
      "name": "Hotel/Accommodation name",
      "type": "Hotel/Hostel/Resort",
      "priceRange": "$XX-$XXX per night",
      "location": "Area/District",
      "description": "Brief description"
    }
  ],
  "restaurants": [
    {
      "name": "Restaurant name",
      "cuisine": "Type of cuisine",
      "priceRange": "$-$$$",
      "mustTry": "Signature dish",
      "location": "Area"
    }
  ],
  "travelTips": ["tip1", "tip2", "tip3"],
  "packingList": ["item1", "item2", "item3"]
}

Make recommendations specific to the destination, budget, and traveler preferences.`;

    const userPrompt = `Create a detailed ${duration} day trip itinerary for ${destination}.
Budget: ${budget}
Number of travelers: ${travelers}
Start date: ${startDate}
Interests/Preferences: ${interests || 'General sightseeing and local experiences'}

Please provide a comprehensive itinerary with daily activities, accommodation suggestions, restaurant recommendations, and practical travel tips.`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'Payment required. Please add credits to your workspace.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      const errorText = await response.text();
      console.error('AI gateway error:', response.status, errorText);
      throw new Error('AI gateway error');
    }

    const data = await response.json();
    const generatedContent = data.choices[0].message.content;
    
    console.log('Raw AI response:', generatedContent);

    // Parse the JSON from the AI response
    let itinerary;
    try {
      // Try to extract JSON if it's wrapped in markdown code blocks
      const jsonMatch = generatedContent.match(/```json\n([\s\S]*?)\n```/) || 
                       generatedContent.match(/```\n([\s\S]*?)\n```/);
      const jsonString = jsonMatch ? jsonMatch[1] : generatedContent;
      itinerary = JSON.parse(jsonString);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      // Fallback: try to parse directly
      itinerary = JSON.parse(generatedContent);
    }

    console.log('Successfully generated itinerary');

    return new Response(
      JSON.stringify({ itinerary }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in generate-trip function:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        details: 'Failed to generate trip itinerary'
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
