import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { EventWithTicketTypes, OrderWithItems } from "@shared/schema";
import { Calendar, MapPin, Ticket, TrendingUp, Users } from "lucide-react";
import EventCard from "@/components/event-card";
import SearchFilters from "@/components/search-filters";

export default function Home() {
  const { user } = useAuth();
  
  const { data: events = [] } = useQuery<EventWithTicketTypes[]>({
    queryKey: ['/api/events'],
  });

  const { data: userOrders = [] } = useQuery<OrderWithItems[]>({
    queryKey: ['/api/user/orders'],
  });

  const upcomingEvents = events.slice(0, 6);
  const recentOrders = userOrders.slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      {/* Welcome Section */}
      <section className="bg-gradient-to-r from-primary/10 to-accent/10 py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-foreground mb-2">
                Welcome back, {user?.firstName || 'Event Enthusiast'}!
              </h1>
              <p className="text-muted-foreground text-lg">
                Discover amazing events happening around Kenya
              </p>
            </div>
            <div className="hidden md:flex space-x-4">
              <Card className="p-4">
                <div className="flex items-center space-x-2">
                  <Ticket className="w-5 h-5 text-primary" />
                  <div>
                    <div className="text-2xl font-bold text-foreground" data-testid="user-tickets-count">
                      {userOrders.reduce((sum, order) => sum + order.orderItems.reduce((itemSum, item) => itemSum + item.quantity, 0), 0)}
                    </div>
                    <div className="text-sm text-muted-foreground">Your Tickets</div>
                  </div>
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5 text-primary" />
                  <div>
                    <div className="text-2xl font-bold text-foreground" data-testid="user-events-count">
                      {userOrders.length}
                    </div>
                    <div className="text-sm text-muted-foreground">Events Attended</div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Link href="/events">
            <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer" data-testid="card-browse-events">
              <CardContent className="p-0 text-center">
                <Calendar className="w-8 h-8 text-primary mx-auto mb-2" />
                <span className="text-sm font-medium">Browse Events</span>
              </CardContent>
            </Card>
          </Link>
          
          <Link href="/cart">
            <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer" data-testid="card-my-cart">
              <CardContent className="p-0 text-center">
                <Ticket className="w-8 h-8 text-primary mx-auto mb-2" />
                <span className="text-sm font-medium">My Cart</span>
              </CardContent>
            </Card>
          </Link>
          
          <Link href="/organizer">
            <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer" data-testid="card-organize-events">
              <CardContent className="p-0 text-center">
                <Users className="w-8 h-8 text-primary mx-auto mb-2" />
                <span className="text-sm font-medium">Organize Events</span>
              </CardContent>
            </Card>
          </Link>
          
          <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer" data-testid="card-analytics">
            <CardContent className="p-0 text-center">
              <TrendingUp className="w-8 h-8 text-primary mx-auto mb-2" />
              <span className="text-sm font-medium">Analytics</span>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <SearchFilters />
          </CardContent>
        </Card>

        {/* Recent Orders */}
        {recentOrders.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-foreground">Your Recent Orders</h2>
              <Button variant="outline" data-testid="button-view-all-orders">
                View All Orders
              </Button>
            </div>
            
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <Card key={order.id} data-testid={`card-order-${order.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-foreground" data-testid={`text-order-id-${order.id}`}>
                          Order #{order.id.slice(-8)}
                        </h3>
                        <p className="text-sm text-muted-foreground" data-testid={`text-order-date-${order.id}`}>
                          {new Date(order.createdAt!).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-foreground" data-testid={`text-order-total-${order.id}`}>
                          KSH {order.totalAmount}
                        </p>
                        <Badge 
                          variant={order.paymentStatus === 'completed' ? 'default' : 'secondary'}
                          data-testid={`badge-payment-status-${order.id}`}
                        >
                          {order.paymentStatus}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Upcoming Events */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">Upcoming Events</h2>
            <Link href="/events">
              <Button variant="outline" data-testid="button-view-all-events">
                View All Events
              </Button>
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
