import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Brain, Users, Award, Heart } from "lucide-react";

const About = () => {
  const values = [
    {
      icon: Brain,
      title: "AI Innovation",
      description: "Leveraging cutting-edge AI technology to revolutionize travel planning.",
    },
    {
      icon: Users,
      title: "Community First",
      description: "Built by travelers, for travelers, with your feedback shaping our future.",
    },
    {
      icon: Award,
      title: "Excellence",
      description: "Committed to delivering the highest quality travel recommendations.",
    },
    {
      icon: Heart,
      title: "Passion",
      description: "Driven by our love for travel and helping others explore the world.",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto">
          {/* Hero */}
          <div className="text-center mb-16 animate-fade-in">
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              About{" "}
              <span className="bg-gradient-primary bg-clip-text text-transparent">
                TripGenius
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              We're on a mission to make travel planning effortless, intelligent, and personalized for everyone.
            </p>
          </div>

          {/* Story */}
          <div className="max-w-4xl mx-auto mb-20 animate-fade-in">
            <Card className="p-8 md:p-12 bg-card/50 backdrop-blur">
              <h2 className="text-3xl font-bold mb-6">Our Story</h2>
              <div className="space-y-4 text-lg text-muted-foreground">
                <p>
                  TripGenius was born from a simple frustration: planning a trip shouldn't take weeks of research, countless browser tabs, and endless spreadsheets. We believed there had to be a better way.
                </p>
                <p>
                  By combining the power of artificial intelligence with deep travel expertise, we've created a platform that understands your unique preferences and crafts personalized itineraries in minutes, not days.
                </p>
                <p>
                  Today, TripGenius helps thousands of travelers discover new destinations, optimize their journeys, and create unforgettable memories—all with the intelligence of AI and the warmth of human insight.
                </p>
              </div>
            </Card>
          </div>

          {/* Values */}
          <div className="mb-20">
            <div className="text-center mb-12 animate-fade-in">
              <h2 className="text-3xl md:text-5xl font-bold mb-4">Our Values</h2>
              <p className="text-muted-foreground text-lg">
                The principles that guide everything we do
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {values.map((value, index) => (
                <Card
                  key={index}
                  className="p-6 hover:shadow-glow transition-all duration-300 hover:-translate-y-1 bg-card/50 backdrop-blur animate-fade-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="p-3 rounded-xl bg-gradient-primary w-fit mb-4">
                    <value.icon className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{value.title}</h3>
                  <p className="text-muted-foreground">{value.description}</p>
                </Card>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-fade-in">
            <Card className="p-8 text-center bg-gradient-primary text-primary-foreground border-0">
              <div className="text-5xl font-bold mb-2">50K+</div>
              <div className="text-lg text-primary-foreground/90">Trips Planned</div>
            </Card>
            <Card className="p-8 text-center bg-gradient-secondary text-secondary-foreground border-0">
              <div className="text-5xl font-bold mb-2">120+</div>
              <div className="text-lg text-secondary-foreground/90">Countries Covered</div>
            </Card>
            <Card className="p-8 text-center bg-gradient-primary text-primary-foreground border-0">
              <div className="text-5xl font-bold mb-2">98%</div>
              <div className="text-lg text-primary-foreground/90">Satisfaction Rate</div>
            </Card>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default About;
