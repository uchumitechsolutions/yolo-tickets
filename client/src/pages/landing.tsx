import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { EventWithTicketTypes } from "@shared/schema";
import { Calendar, MapPin, Users, Search, CreditCard, QrCode } from "lucide-react";

export default function Landing() {
  const { data: events = [] } = useQuery<EventWithTicketTypes[]>({
    queryKey: ['/api/events'],
  });

  const featuredEvents = events.slice(0, 3);

  const categories = [
    { name: "Music", icon: "🎵" },
    { name: "Tech", icon: "💻" },
    { name: "Arts", icon: "🎨" },
    { name: "Food", icon: "🍽️" },
    { name: "Sports", icon: "🏃" },
    { name: "Business", icon: "💼" },
  ];

  const handleSearch = () => {
    // TODO: Implement search functionality
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/5 to-accent py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6">
            Find & Book Amazing Events in Kenya
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Discover concerts, conferences, festivals, and more. Secure your tickets instantly with M-Pesa or Visa.
          </p>
          
          {/* Search Bar */}
          <Card className="p-6 max-w-4xl mx-auto">
            <CardContent className="p-0">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    placeholder="Search events..."
                    className="pl-10"
                    data-testid="input-search-events"
                  />
                </div>
                <Select>
                  <SelectTrigger data-testid="select-city">
                    <MapPin className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="All Cities" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Cities</SelectItem>
                    <SelectItem value="nairobi">Nairobi</SelectItem>
                    <SelectItem value="mombasa">Mombasa</SelectItem>
                    <SelectItem value="kisumu">Kisumu</SelectItem>
                  </SelectContent>
                </Select>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    type="date"
                    className="pl-10"
                    data-testid="input-event-date"
                  />
                </div>
                <Button onClick={handleSearch} data-testid="button-search">
                  Search Events
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Featured Events */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-foreground">Featured Events</h2>
            <Link href="/events">
              <Button variant="outline" data-testid="link-view-all-events">View All Events</Button>
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredEvents.map((event) => (
              <Card key={event.id} className="overflow-hidden hover:shadow-xl transition-shadow" data-testid={`card-event-${event.id}`}>
                <img 
                  src={event.imageUrl || "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400"} 
                  alt={event.title}
                  className="w-full h-48 object-cover" 
                />
                <CardContent className="p-6">
                  <div className="flex items-center space-x-2 mb-2">
                    <Badge variant="secondary" data-testid={`badge-category-${event.id}`}>
                      {event.category}
                    </Badge>
                    <span className="text-muted-foreground text-sm" data-testid={`text-date-${event.id}`}>
                      {new Date(event.startDate).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-2" data-testid={`text-title-${event.id}`}>
                    {event.title}
                  </h3>
                  <p className="text-muted-foreground text-sm mb-3" data-testid={`text-venue-${event.id}`}>
                    {event.venue}, {event.location}
                  </p>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2" data-testid={`text-description-${event.id}`}>
                    {event.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-foreground" data-testid={`text-price-${event.id}`}>
                      From KSH {event.ticketTypes.length > 0 ? Math.min(...event.ticketTypes.map(t => parseFloat(t.price))) : 0}
                    </span>
                    <Link href={`/events/${event.id}`}>
                      <Button data-testid={`button-view-details-${event.id}`}>
                        View Details
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-foreground text-center mb-12">Browse by Category</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {categories.map((category) => (
              <div key={category.name} className="text-center group cursor-pointer" data-testid={`category-${category.name.toLowerCase()}`}>
                <div className="bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3 group-hover:bg-primary/20 transition-colors">
                  <span className="text-2xl">{category.icon}</span>
                </div>
                <span className="text-sm font-medium text-foreground">{category.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-foreground text-center mb-12">How YoloTickets Works</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-primary/10 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
                <Search className="text-primary w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-4">1. Find Your Event</h3>
              <p className="text-muted-foreground">Browse thousands of events across Kenya. Use our powerful search and filters to find exactly what you're looking for.</p>
            </div>
            
            <div className="text-center">
              <div className="bg-primary/10 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
                <CreditCard className="text-primary w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-4">2. Secure Payment</h3>
              <p className="text-muted-foreground">Pay safely with M-Pesa or Visa. Our secure checkout process ensures your payment information is protected.</p>
            </div>
            
            <div className="text-center">
              <div className="bg-primary/10 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
                <QrCode className="text-primary w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-4">3. Get Your Ticket</h3>
              <p className="text-muted-foreground">Receive your ticket instantly via email with a QR code. Just scan at the entrance and enjoy your event!</p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <Card className="p-8">
            <CardContent className="p-0">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
                <div>
                  <div className="text-3xl font-bold text-primary mb-2" data-testid="stat-tickets-sold">50,000+</div>
                  <div className="text-muted-foreground">Tickets Sold</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-primary mb-2" data-testid="stat-events-hosted">1,200+</div>
                  <div className="text-muted-foreground">Events Hosted</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-primary mb-2" data-testid="stat-satisfaction">98%</div>
                  <div className="text-muted-foreground">Customer Satisfaction</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-primary mb-2" data-testid="stat-support">24/7</div>
                  <div className="text-muted-foreground">Customer Support</div>
                </div>
              </div>
              
              <div className="mt-12 text-center">
                <h3 className="text-2xl font-bold text-foreground mb-6">Trusted Payment Partners</h3>
                <div className="flex items-center justify-center space-x-8 opacity-60">
                  <div className="flex items-center space-x-2">
                    <CreditCard className="w-8 h-8" />
                    <span className="font-bold text-lg">Visa</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center">
                      <span className="text-white font-bold text-xs">M-PESA</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Organizer CTA */}
      <section className="py-16 bg-gradient-to-br from-primary/5 to-accent">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-foreground mb-4">Organize Your Own Events</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Create, manage, and track your events with our powerful organizer dashboard. 
            Built for event professionals and first-time organizers alike.
          </p>
          
          <div className="flex justify-center space-x-4">
            <Button size="lg" data-testid="button-sign-up">
              <a href="/api/login">Sign Up Free</a>
            </Button>
            <Button variant="outline" size="lg" data-testid="button-learn-more">
              Learn More
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
