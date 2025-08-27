import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { EventWithTicketTypes } from "@shared/schema";
import { useCart } from "@/hooks/useCart";
import TicketSelector from "@/components/ticket-selector";
import { Calendar, MapPin, Users, Clock, Share2, Heart, ArrowLeft } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface RouteParams {
  id: string;
}

export default function EventDetail() {
  const { id } = useParams<RouteParams>();
  const { addToCart } = useCart();

  const { data: event, isLoading, error } = useQuery<EventWithTicketTypes>({
    queryKey: ['/api/events', id],
    queryFn: async () => {
      const response = await fetch(`/api/events/${id}`);
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Event not found');
        }
        throw new Error('Failed to fetch event details');
      }
      return response.json();
    },
  });

  const handleAddToCart = (ticketTypeId: string, quantity: number) => {
    if (!event) return;
    
    const ticketType = event.ticketTypes.find(t => t.id === ticketTypeId);
    if (!ticketType) return;

    addToCart({
      ticketTypeId,
      eventId: event.id,
      eventTitle: event.title,
      ticketTypeName: ticketType.name,
      price: parseFloat(ticketType.price),
      quantity,
    });

    toast({
      title: "Added to Cart",
      description: `${quantity} x ${ticketType.name} added to your cart`,
    });
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: event?.title,
          text: event?.description,
          url: window.location.href,
        });
      } catch (err) {
        // User cancelled sharing
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: "Link Copied",
        description: "Event link copied to clipboard",
      });
    }
  };

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatTime = (date: string | Date) => {
    return new Date(date).toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="p-8 text-center">
          <CardContent>
            <h2 className="text-2xl font-bold text-foreground mb-4">Event Not Found</h2>
            <p className="text-muted-foreground mb-6">
              The event you're looking for doesn't exist or has been removed.
            </p>
            <Link href="/events">
              <Button data-testid="button-back-to-events">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Events
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading || !event) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Skeleton className="h-8 w-32" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Skeleton className="w-full h-64 rounded-lg mb-6" />
            <Skeleton className="h-8 w-3/4 mb-4" />
            <Skeleton className="h-4 w-1/2 mb-6" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
          <div>
            <Skeleton className="w-full h-96 rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  const isEventPast = new Date(event.endDate) < new Date();
  const isEventCancelled = event.status === 'cancelled';

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <div className="mb-6">
          <Link href="/events">
            <Button variant="ghost" data-testid="button-back">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Events
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Event Image */}
            <div className="relative mb-6">
              <img 
                src={event.imageUrl || "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=500"} 
                alt={event.title}
                className="w-full h-64 md:h-80 object-cover rounded-lg"
                data-testid="event-hero-image"
              />
              {isEventCancelled && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
                  <Badge variant="destructive" className="text-2xl px-6 py-3">
                    CANCELLED
                  </Badge>
                </div>
              )}
            </div>

            {/* Event Header */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <Badge variant="secondary" className="text-sm" data-testid="event-category">
                  {event.category}
                </Badge>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" onClick={handleShare} data-testid="button-share">
                    <Share2 className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="sm" data-testid="button-save">
                    <Heart className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4" data-testid="event-title">
                {event.title}
              </h1>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-muted-foreground">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5" />
                  <div>
                    <div className="font-medium text-foreground" data-testid="event-date">
                      {formatDate(event.startDate)}
                    </div>
                    <div className="text-sm" data-testid="event-time">
                      {formatTime(event.startDate)} - {formatTime(event.endDate)}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <MapPin className="w-5 h-5" />
                  <div>
                    <div className="font-medium text-foreground" data-testid="event-venue">
                      {event.venue}
                    </div>
                    <div className="text-sm" data-testid="event-location">
                      {event.location}
                    </div>
                  </div>
                </div>
              </div>

              {isEventPast && !isEventCancelled && (
                <Badge variant="outline" className="mt-4">
                  This event has ended
                </Badge>
              )}
            </div>

            {/* Event Description */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>About This Event</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground whitespace-pre-wrap" data-testid="event-description">
                  {event.description}
                </p>
              </CardContent>
            </Card>

            {/* Organizer Info */}
            {event.organizer && (
              <Card>
                <CardHeader>
                  <CardTitle>Organized by</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-4">
                    <Avatar>
                      <AvatarImage 
                        src={event.organizer.profileImageUrl || ""} 
                        alt={`${event.organizer.firstName} ${event.organizer.lastName}`}
                      />
                      <AvatarFallback>
                        {event.organizer.firstName?.charAt(0)}{event.organizer.lastName?.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-semibold text-foreground" data-testid="organizer-name">
                        {event.organizer.firstName} {event.organizer.lastName}
                      </h3>
                      <p className="text-sm text-muted-foreground" data-testid="organizer-email">
                        {event.organizer.email}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar - Ticket Selection */}
          <div>
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Select Tickets</span>
                  {!isEventPast && !isEventCancelled && (
                    <Badge variant="outline" className="text-xs">
                      Available
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isEventCancelled ? (
                  <div className="text-center py-8">
                    <h3 className="font-semibold text-foreground mb-2">Event Cancelled</h3>
                    <p className="text-sm text-muted-foreground">
                      This event has been cancelled by the organizer.
                    </p>
                  </div>
                ) : isEventPast ? (
                  <div className="text-center py-8">
                    <h3 className="font-semibold text-foreground mb-2">Event Ended</h3>
                    <p className="text-sm text-muted-foreground">
                      This event has already taken place.
                    </p>
                  </div>
                ) : event.ticketTypes.length === 0 ? (
                  <div className="text-center py-8">
                    <h3 className="font-semibold text-foreground mb-2">No Tickets Available</h3>
                    <p className="text-sm text-muted-foreground">
                      Tickets for this event are not yet available.
                    </p>
                  </div>
                ) : (
                  <TicketSelector 
                    ticketTypes={event.ticketTypes} 
                    onAddToCart={handleAddToCart}
                  />
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
