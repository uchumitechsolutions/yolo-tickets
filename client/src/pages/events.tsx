import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EventWithTicketTypes } from "@shared/schema";
import SearchFilters, { SearchFilters as SearchFiltersType } from "@/components/search-filters";
import EventCard from "@/components/event-card";
import { Calendar, MapPin } from "lucide-react";

export default function Events() {
  const [filters, setFilters] = useState<SearchFiltersType>({
    search: "",
    category: "",
    location: "",
    startDate: "",
    endDate: "",
  });

  const { data: events = [], isLoading, error } = useQuery<EventWithTicketTypes[]>({
    queryKey: ['/api/events', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.set(key, value);
      });
      
      const response = await fetch(`/api/events?${params.toString()}`);
      if (!response.ok) throw new Error('Failed to fetch events');
      return response.json();
    },
  });

  const handleSearch = (newFilters: SearchFiltersType) => {
    setFilters(newFilters);
  };

  const upcomingEvents = events.filter(event => new Date(event.startDate) >= new Date());
  const pastEvents = events.filter(event => new Date(event.startDate) < new Date());

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="p-8 text-center">
          <CardContent>
            <p className="text-destructive mb-4">Failed to load events</p>
            <Button onClick={() => window.location.reload()} data-testid="button-retry">
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="bg-gradient-to-r from-primary/10 to-accent/10 py-12">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-foreground mb-4">Discover Events</h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Find amazing events happening across Kenya. From concerts to conferences, 
              there's something for everyone.
            </p>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        {/* Search and Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <SearchFilters onSearch={handleSearch} />
          </CardContent>
        </Card>

        {/* Results Summary */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <h2 className="text-2xl font-bold text-foreground">
              {isLoading ? 'Loading...' : `${events.length} Events Found`}
            </h2>
            {filters.category && (
              <Badge variant="outline" data-testid="active-category-filter">
                {filters.category}
              </Badge>
            )}
            {filters.location && (
              <Badge variant="outline" data-testid="active-location-filter">
                <MapPin className="w-3 h-3 mr-1" />
                {filters.location}
              </Badge>
            )}
          </div>
        </div>

        {isLoading ? (
          /* Loading Skeletons */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <Card key={index} className="overflow-hidden">
                <Skeleton className="w-full h-48" />
                <CardContent className="p-6">
                  <Skeleton className="h-4 w-20 mb-2" />
                  <Skeleton className="h-6 w-full mb-2" />
                  <Skeleton className="h-4 w-32 mb-4" />
                  <div className="flex justify-between items-center">
                    <Skeleton className="h-6 w-24" />
                    <Skeleton className="h-8 w-24" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : events.length === 0 ? (
          /* Empty State */
          <Card className="p-12 text-center">
            <CardContent>
              <div className="mx-auto w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-6">
                <Calendar className="w-12 h-12 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">No Events Found</h3>
              <p className="text-muted-foreground mb-6">
                {Object.values(filters).some(v => v) 
                  ? "Try adjusting your search criteria or clearing filters"
                  : "No events are currently available"
                }
              </p>
              {Object.values(filters).some(v => v) && (
                <Button 
                  variant="outline"
                  onClick={() => setFilters({
                    search: "",
                    category: "",
                    location: "",
                    startDate: "",
                    endDate: "",
                  })}
                  data-testid="button-clear-all-filters"
                >
                  Clear All Filters
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          /* Events Grid */
          <div className="space-y-8">
            {/* Upcoming Events */}
            {upcomingEvents.length > 0 && (
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-4">
                  Upcoming Events ({upcomingEvents.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {upcomingEvents.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>
              </div>
            )}

            {/* Past Events */}
            {pastEvents.length > 0 && (
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-4 opacity-75">
                  Past Events ({pastEvents.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 opacity-75">
                  {pastEvents.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Call to Action for Organizers */}
        {events.length > 0 && (
          <Card className="mt-12 bg-gradient-to-r from-primary/5 to-accent/5">
            <CardContent className="p-8 text-center">
              <h3 className="text-2xl font-bold text-foreground mb-4">
                Can't Find What You're Looking For?
              </h3>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                Join thousands of event organizers who trust YoloTickets to manage their events. 
                Create your own event and reach your audience across Kenya.
              </p>
              <Button size="lg" data-testid="button-create-event">
                Create Your Event
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
