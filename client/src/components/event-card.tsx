import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EventWithTicketTypes } from "@shared/schema";
import { Calendar, MapPin } from "lucide-react";

interface EventCardProps {
  event: EventWithTicketTypes;
}

export default function EventCard({ event }: EventCardProps) {
  const minPrice = event.ticketTypes.length > 0 
    ? Math.min(...event.ticketTypes.map(t => parseFloat(t.price)))
    : 0;

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatTime = (date: string | Date) => {
    return new Date(date).toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Card 
      className="overflow-hidden hover:shadow-xl transition-shadow cursor-pointer group" 
      data-testid={`event-card-${event.id}`}
    >
      <div className="relative">
        <img 
          src={event.imageUrl || "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400"} 
          alt={event.title}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300" 
          data-testid={`event-image-${event.id}`}
        />
        <div className="absolute top-4 left-4">
          <Badge 
            variant="secondary" 
            className="bg-white/90 text-foreground"
            data-testid={`event-category-${event.id}`}
          >
            {event.category}
          </Badge>
        </div>
        {event.status === 'cancelled' && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <Badge variant="destructive" className="text-lg px-4 py-2">
              CANCELLED
            </Badge>
          </div>
        )}
      </div>
      
      <CardContent className="p-6">
        <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-3">
          <div className="flex items-center space-x-1">
            <Calendar className="w-4 h-4" />
            <span data-testid={`event-date-${event.id}`}>
              {formatDate(event.startDate)}
            </span>
          </div>
          <div className="flex items-center space-x-1">
            <MapPin className="w-4 h-4" />
            <span data-testid={`event-location-${event.id}`}>
              {event.location}
            </span>
          </div>
        </div>

        <h3 
          className="text-xl font-semibold text-foreground mb-2 line-clamp-2"
          data-testid={`event-title-${event.id}`}
        >
          {event.title}
        </h3>
        
        <p 
          className="text-muted-foreground text-sm mb-3"
          data-testid={`event-venue-${event.id}`}
        >
          {event.venue}
        </p>
        
        <p 
          className="text-sm text-muted-foreground mb-4 line-clamp-3"
          data-testid={`event-description-${event.id}`}
        >
          {event.description}
        </p>

        <div className="flex items-center justify-between">
          <div>
            {minPrice > 0 ? (
              <span 
                className="text-lg font-bold text-foreground"
                data-testid={`event-price-${event.id}`}
              >
                From KSH {minPrice.toLocaleString()}
              </span>
            ) : (
              <span 
                className="text-lg font-bold text-green-600"
                data-testid={`event-free-${event.id}`}
              >
                FREE
              </span>
            )}
            <div className="text-xs text-muted-foreground">
              {formatTime(event.startDate)}
            </div>
          </div>
          
          <Link href={`/events/${event.id}`}>
            <Button 
              size="sm"
              disabled={event.status === 'cancelled'}
              data-testid={`event-view-button-${event.id}`}
            >
              View Details
            </Button>
          </Link>
        </div>

        {/* Organizer info */}
        {event.organizer && (
          <div className="mt-4 pt-4 border-t border-border">
            <div className="flex items-center space-x-2">
              {event.organizer.profileImageUrl && (
                <img 
                  src={event.organizer.profileImageUrl}
                  alt={`${event.organizer.firstName} ${event.organizer.lastName}`}
                  className="w-6 h-6 rounded-full object-cover"
                />
              )}
              <span 
                className="text-sm text-muted-foreground"
                data-testid={`event-organizer-${event.id}`}
              >
                by {event.organizer.firstName} {event.organizer.lastName}
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
