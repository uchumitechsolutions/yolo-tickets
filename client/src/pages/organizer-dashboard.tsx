import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { EventWithTicketTypes, insertEventSchema, insertTicketTypeSchema } from "@shared/schema";
import { Calendar, MapPin, Plus, Users, TrendingUp, DollarSign, Eye, Edit, Trash2, BarChart3 } from "lucide-react";

export default function OrganizerDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isCreateEventOpen, setIsCreateEventOpen] = useState(false);
  const [isCreateTicketOpen, setIsCreateTicketOpen] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string>("");

  // Redirect if not authenticated or not an organizer
  useEffect(() => {
    if (user && user.role !== "organizer" && user.role !== "admin") {
      toast({
        title: "Unauthorized",
        description: "You need organizer access to view this page.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 1000);
    }
  }, [user, toast]);

  // Fetch organizer events
  const { data: events = [], isLoading: eventsLoading } = useQuery<EventWithTicketTypes[]>({
    queryKey: ['/api/organizer/events'],
    retry: false,
  });

  // Fetch organizer analytics
  const { data: analytics } = useQuery({
    queryKey: ['/api/organizer/analytics'],
    retry: false,
  });

  // Event creation form
  const eventForm = useForm({
    resolver: zodResolver(insertEventSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "",
      location: "",
      venue: "",
      startDate: "",
      endDate: "",
      imageUrl: "",
    },
  });

  // Ticket type creation form
  const ticketForm = useForm({
    resolver: zodResolver(insertTicketTypeSchema.omit({ eventId: true })),
    defaultValues: {
      name: "",
      description: "",
      price: "",
      maxQuantity: 0,
      availableQuantity: 0,
    },
  });

  // Create event mutation
  const createEventMutation = useMutation({
    mutationFn: async (eventData: any) => {
      const response = await apiRequest('POST', '/api/events', eventData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/organizer/events'] });
      queryClient.invalidateQueries({ queryKey: ['/api/organizer/analytics'] });
      setIsCreateEventOpen(false);
      eventForm.reset();
      toast({
        title: "Event Created",
        description: "Your event has been created successfully!",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create event. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Create ticket type mutation
  const createTicketMutation = useMutation({
    mutationFn: async ({ eventId, ticketData }: { eventId: string; ticketData: any }) => {
      const response = await apiRequest('POST', `/api/events/${eventId}/ticket-types`, ticketData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/organizer/events'] });
      setIsCreateTicketOpen(false);
      ticketForm.reset();
      toast({
        title: "Ticket Type Created",
        description: "Ticket type has been added successfully!",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create ticket type. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onCreateEvent = (data: any) => {
    createEventMutation.mutate({
      ...data,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
    });
  };

  const onCreateTicket = (data: any) => {
    if (!selectedEventId) return;
    
    createTicketMutation.mutate({
      eventId: selectedEventId,
      ticketData: {
        ...data,
        price: data.price.toString(),
      },
    });
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-primary/80 py-12">
        <div className="container mx-auto px-4">
          <div className="text-white">
            <h1 className="text-3xl font-bold mb-2">Organizer Dashboard</h1>
            <p className="opacity-90">Welcome back, {user.firstName || 'Organizer'}</p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="events" data-testid="tab-events">My Events</TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-5 h-5 text-primary" />
                    <div>
                      <div className="text-2xl font-bold text-foreground" data-testid="stat-events">
                        {analytics?.totalEvents || 0}
                      </div>
                      <div className="text-sm text-muted-foreground">Total Events</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-2">
                    <Users className="w-5 h-5 text-primary" />
                    <div>
                      <div className="text-2xl font-bold text-foreground" data-testid="stat-tickets">
                        {analytics?.totalTicketsSold || 0}
                      </div>
                      <div className="text-sm text-muted-foreground">Tickets Sold</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-2">
                    <DollarSign className="w-5 h-5 text-primary" />
                    <div>
                      <div className="text-2xl font-bold text-foreground" data-testid="stat-revenue">
                        KSH {(analytics?.totalRevenue || 0).toLocaleString()}
                      </div>
                      <div className="text-sm text-muted-foreground">Total Revenue</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    <div>
                      <div className="text-2xl font-bold text-foreground" data-testid="stat-avg-capacity">
                        {events.length > 0 ? Math.round((analytics?.totalTicketsSold || 0) / events.length * 100) : 0}%
                      </div>
                      <div className="text-sm text-muted-foreground">Avg. Capacity</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Dialog open={isCreateEventOpen} onOpenChange={setIsCreateEventOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="h-20 flex-col space-y-2" data-testid="button-create-event">
                        <Plus className="w-5 h-5" />
                        <span>Create Event</span>
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Create New Event</DialogTitle>
                      </DialogHeader>
                      <Form {...eventForm}>
                        <form onSubmit={eventForm.handleSubmit(onCreateEvent)} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={eventForm.control}
                              name="title"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Event Title</FormLabel>
                                  <FormControl>
                                    <Input {...field} data-testid="input-event-title" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            <FormField
                              control={eventForm.control}
                              name="category"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Category</FormLabel>
                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                      <SelectTrigger data-testid="select-event-category">
                                        <SelectValue placeholder="Select category" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="music">Music</SelectItem>
                                      <SelectItem value="tech">Tech</SelectItem>
                                      <SelectItem value="arts">Arts</SelectItem>
                                      <SelectItem value="food">Food</SelectItem>
                                      <SelectItem value="sports">Sports</SelectItem>
                                      <SelectItem value="business">Business</SelectItem>
                                      <SelectItem value="comedy">Comedy</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <FormField
                            control={eventForm.control}
                            name="description"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Description</FormLabel>
                                <FormControl>
                                  <Textarea {...field} rows={3} data-testid="textarea-event-description" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={eventForm.control}
                              name="venue"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Venue</FormLabel>
                                  <FormControl>
                                    <Input {...field} data-testid="input-event-venue" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            <FormField
                              control={eventForm.control}
                              name="location"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>City</FormLabel>
                                  <FormControl>
                                    <Input {...field} data-testid="input-event-location" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={eventForm.control}
                              name="startDate"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Start Date & Time</FormLabel>
                                  <FormControl>
                                    <Input type="datetime-local" {...field} data-testid="input-start-date" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            <FormField
                              control={eventForm.control}
                              name="endDate"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>End Date & Time</FormLabel>
                                  <FormControl>
                                    <Input type="datetime-local" {...field} data-testid="input-end-date" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <FormField
                            control={eventForm.control}
                            name="imageUrl"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Image URL (Optional)</FormLabel>
                                <FormControl>
                                  <Input {...field} placeholder="https://example.com/image.jpg" data-testid="input-image-url" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <div className="flex space-x-2 pt-4">
                            <Button 
                              type="submit" 
                              disabled={createEventMutation.isPending}
                              data-testid="button-submit-event"
                            >
                              {createEventMutation.isPending ? "Creating..." : "Create Event"}
                            </Button>
                            <Button 
                              type="button" 
                              variant="outline" 
                              onClick={() => setIsCreateEventOpen(false)}
                              data-testid="button-cancel-event"
                            >
                              Cancel
                            </Button>
                          </div>
                        </form>
                      </Form>
                    </DialogContent>
                  </Dialog>

                  <Button variant="outline" className="h-20 flex-col space-y-2" data-testid="button-view-analytics">
                    <BarChart3 className="w-5 h-5" />
                    <span>Analytics</span>
                  </Button>

                  <Button variant="outline" className="h-20 flex-col space-y-2" data-testid="button-scan-tickets">
                    <Eye className="w-5 h-5" />
                    <span>Scan Tickets</span>
                  </Button>

                  <Button variant="outline" className="h-20 flex-col space-y-2" data-testid="button-attendee-list">
                    <Users className="w-5 h-5" />
                    <span>Attendees</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="events" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-foreground">My Events</h2>
              <Dialog open={isCreateEventOpen} onOpenChange={setIsCreateEventOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-create-new-event">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Event
                  </Button>
                </DialogTrigger>
              </Dialog>
            </div>

            {eventsLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              </div>
            ) : events.length === 0 ? (
              <Card className="p-12 text-center">
                <CardContent>
                  <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-foreground mb-2">No Events Yet</h3>
                  <p className="text-muted-foreground mb-6">
                    Create your first event to start selling tickets
                  </p>
                  <Button onClick={() => setIsCreateEventOpen(true)} data-testid="button-create-first-event">
                    Create Your First Event
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {events.map((event) => (
                  <Card key={event.id} className="overflow-hidden" data-testid={`event-card-${event.id}`}>
                    <img 
                      src={event.imageUrl || "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400"} 
                      alt={event.title}
                      className="w-full h-32 object-cover"
                    />
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <Badge variant="secondary">{event.category}</Badge>
                        <Badge variant={event.status === 'active' ? 'default' : 'destructive'}>
                          {event.status}
                        </Badge>
                      </div>
                      
                      <h3 className="font-semibold text-foreground mb-2 line-clamp-2">{event.title}</h3>
                      
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-3">
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(event.startDate).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <MapPin className="w-4 h-4" />
                          <span>{event.location}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                          {event.ticketTypes.length} ticket types
                        </span>
                        <div className="flex space-x-2">
                          <Link href={`/events/${event.id}`}>
                            <Button size="sm" variant="outline" data-testid={`button-view-${event.id}`}>
                              <Eye className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => {
                              setSelectedEventId(event.id);
                              setIsCreateTicketOpen(true);
                            }}
                            data-testid={`button-add-tickets-${event.id}`}
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Add Ticket Type Dialog */}
            <Dialog open={isCreateTicketOpen} onOpenChange={setIsCreateTicketOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Ticket Type</DialogTitle>
                </DialogHeader>
                <Form {...ticketForm}>
                  <form onSubmit={ticketForm.handleSubmit(onCreateTicket)} className="space-y-4">
                    <FormField
                      control={ticketForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Ticket Name</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="e.g. General Admission" data-testid="input-ticket-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={ticketForm.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description (Optional)</FormLabel>
                          <FormControl>
                            <Textarea {...field} rows={2} data-testid="textarea-ticket-description" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={ticketForm.control}
                        name="price"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Price (KSH)</FormLabel>
                            <FormControl>
                              <Input type="number" {...field} placeholder="0" data-testid="input-ticket-price" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={ticketForm.control}
                        name="availableQuantity"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Quantity</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                {...field} 
                                onChange={(e) => {
                                  const value = parseInt(e.target.value);
                                  field.onChange(value);
                                  ticketForm.setValue('maxQuantity', value);
                                }}
                                data-testid="input-ticket-quantity"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="flex space-x-2 pt-4">
                      <Button 
                        type="submit" 
                        disabled={createTicketMutation.isPending}
                        data-testid="button-submit-ticket"
                      >
                        {createTicketMutation.isPending ? "Adding..." : "Add Ticket Type"}
                      </Button>
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => setIsCreateTicketOpen(false)}
                        data-testid="button-cancel-ticket"
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <h2 className="text-2xl font-bold text-foreground">Analytics & Insights</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-5 h-5 text-primary" />
                    <div>
                      <div className="text-2xl font-bold text-foreground" data-testid="analytics-total-events">
                        {analytics?.totalEvents || 0}
                      </div>
                      <div className="text-sm text-muted-foreground">Total Events</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-2">
                    <Users className="w-5 h-5 text-primary" />
                    <div>
                      <div className="text-2xl font-bold text-foreground" data-testid="analytics-tickets-sold">
                        {analytics?.totalTicketsSold || 0}
                      </div>
                      <div className="text-sm text-muted-foreground">Tickets Sold</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-2">
                    <DollarSign className="w-5 h-5 text-primary" />
                    <div>
                      <div className="text-2xl font-bold text-foreground" data-testid="analytics-total-revenue">
                        KSH {(analytics?.totalRevenue || 0).toLocaleString()}
                      </div>
                      <div className="text-sm text-muted-foreground">Total Revenue</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    <div>
                      <div className="text-2xl font-bold text-foreground" data-testid="analytics-avg-revenue">
                        KSH {analytics?.totalEvents ? Math.round((analytics.totalRevenue || 0) / analytics.totalEvents).toLocaleString() : 0}
                      </div>
                      <div className="text-sm text-muted-foreground">Avg. per Event</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Event Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Detailed analytics and charts will be available soon. This will include:
                </p>
                <ul className="list-disc list-inside text-muted-foreground mt-2 space-y-1">
                  <li>Sales trends over time</li>
                  <li>Popular event categories</li>
                  <li>Audience demographics</li>
                  <li>Revenue breakdown by event</li>
                </ul>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
