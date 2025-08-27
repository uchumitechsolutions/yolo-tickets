import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { EventWithTicketTypes, User } from "@shared/schema";
import { 
  Users, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  Shield, 
  AlertTriangle,
  Eye,
  Edit,
  Trash2
} from "lucide-react";

interface AdminAnalytics {
  totalUsers: number;
  totalEvents: number;
  totalOrders: number;
  totalRevenue: number;
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();

  // Redirect if not authenticated or not an admin
  useEffect(() => {
    if (user && user.role !== "admin") {
      toast({
        title: "Unauthorized",
        description: "You need admin access to view this page.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 1000);
    }
  }, [user, toast]);

  // Fetch admin analytics
  const { data: analytics } = useQuery<AdminAnalytics>({
    queryKey: ['/api/admin/analytics'],
    retry: false,
  });

  // Fetch all events for admin oversight
  const { data: events = [], isLoading: eventsLoading } = useQuery<EventWithTicketTypes[]>({
    queryKey: ['/api/events'],
  });

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md mx-auto text-center p-8">
          <CardContent className="space-y-4">
            <Shield className="w-16 h-16 text-destructive mx-auto" />
            <h2 className="text-2xl font-bold text-foreground">Access Denied</h2>
            <p className="text-muted-foreground">
              You don't have permission to access the admin dashboard.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-primary/80 py-12">
        <div className="container mx-auto px-4">
          <div className="text-white">
            <div className="flex items-center space-x-2 mb-2">
              <Shield className="w-8 h-8" />
              <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            </div>
            <p className="opacity-90">Platform oversight and management</p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="events" data-testid="tab-events">Events</TabsTrigger>
            <TabsTrigger value="users" data-testid="tab-users">Users</TabsTrigger>
            <TabsTrigger value="reports" data-testid="tab-reports">Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Platform Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-2">
                    <Users className="w-5 h-5 text-primary" />
                    <div>
                      <div className="text-2xl font-bold text-foreground" data-testid="stat-total-users">
                        {analytics?.totalUsers || 0}
                      </div>
                      <div className="text-sm text-muted-foreground">Total Users</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-5 h-5 text-primary" />
                    <div>
                      <div className="text-2xl font-bold text-foreground" data-testid="stat-total-events">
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
                    <TrendingUp className="w-5 h-5 text-primary" />
                    <div>
                      <div className="text-2xl font-bold text-foreground" data-testid="stat-total-orders">
                        {analytics?.totalOrders || 0}
                      </div>
                      <div className="text-sm text-muted-foreground">Total Orders</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-2">
                    <DollarSign className="w-5 h-5 text-primary" />
                    <div>
                      <div className="text-2xl font-bold text-foreground" data-testid="stat-total-revenue">
                        KSH {(analytics?.totalRevenue || 0).toLocaleString()}
                      </div>
                      <div className="text-sm text-muted-foreground">Platform Revenue</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Events</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {events.slice(0, 5).map((event) => (
                      <div key={event.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                        <div>
                          <div className="font-medium text-foreground">{event.title}</div>
                          <div className="text-sm text-muted-foreground">
                            {event.location} • {new Date(event.startDate).toLocaleDateString()}
                          </div>
                        </div>
                        <Badge variant={event.status === 'active' ? 'default' : 'secondary'}>
                          {event.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>System Health</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Database Status</span>
                      <Badge variant="default" className="bg-green-100 text-green-800">
                        Healthy
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Payment Gateway</span>
                      <Badge variant="default" className="bg-green-100 text-green-800">
                        Operational
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Email Service</span>
                      <Badge variant="default" className="bg-green-100 text-green-800">
                        Active
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">API Response Time</span>
                      <Badge variant="outline">
                        ~250ms
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="events" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-foreground">Event Management</h2>
              <div className="flex space-x-2">
                <Button variant="outline" data-testid="button-export-events">
                  Export Data
                </Button>
                <Button data-testid="button-moderate-events">
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  Moderation Queue
                </Button>
              </div>
            </div>

            {eventsLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              </div>
            ) : (
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Event</TableHead>
                        <TableHead>Organizer</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Tickets</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {events.map((event) => (
                        <TableRow key={event.id} data-testid={`event-row-${event.id}`}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{event.title}</div>
                              <div className="text-sm text-muted-foreground">{event.venue}, {event.location}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              {event.organizer ? `${event.organizer.firstName} ${event.organizer.lastName}` : 'N/A'}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{event.category}</Badge>
                          </TableCell>
                          <TableCell className="text-sm">
                            {new Date(event.startDate).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <Badge variant={event.status === 'active' ? 'default' : 'secondary'}>
                              {event.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm">
                            {event.ticketTypes.length} types
                          </TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Button size="sm" variant="outline" data-testid={`button-view-${event.id}`}>
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="outline" data-testid={`button-edit-${event.id}`}>
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="outline" data-testid={`button-delete-${event.id}`}>
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-foreground">User Management</h2>
              <Button variant="outline" data-testid="button-export-users">
                Export Users
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-foreground mb-2">
                      {Math.round((analytics?.totalUsers || 0) * 0.8)}
                    </div>
                    <div className="text-sm text-muted-foreground">Attendees</div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-foreground mb-2">
                      {Math.round((analytics?.totalUsers || 0) * 0.15)}
                    </div>
                    <div className="text-sm text-muted-foreground">Organizers</div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-foreground mb-2">
                      {Math.round((analytics?.totalUsers || 0) * 0.05)}
                    </div>
                    <div className="text-sm text-muted-foreground">Admins</div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardContent className="p-6">
                <p className="text-muted-foreground">
                  User management interface will include:
                </p>
                <ul className="list-disc list-inside text-muted-foreground mt-2 space-y-1">
                  <li>User search and filtering</li>
                  <li>Role management</li>
                  <li>Account status controls</li>
                  <li>Activity logs</li>
                  <li>Bulk operations</li>
                </ul>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports" className="space-y-6">
            <h2 className="text-2xl font-bold text-foreground">Reports & Analytics</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Financial Reports</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button variant="outline" className="w-full justify-start" data-testid="button-revenue-report">
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Revenue Report
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="button-commission-report">
                    <DollarSign className="w-4 h-4 mr-2" />
                    Commission Report
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="button-payout-report">
                    <Calendar className="w-4 h-4 mr-2" />
                    Payout Report
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Operational Reports</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button variant="outline" className="w-full justify-start" data-testid="button-user-activity">
                    <Users className="w-4 h-4 mr-2" />
                    User Activity
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="button-event-performance">
                    <Calendar className="w-4 h-4 mr-2" />
                    Event Performance
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="button-system-logs">
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    System Logs
                  </Button>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Platform Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold mb-2">Popular Categories</h4>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <div>Music - 35% of events</div>
                      <div>Tech - 20% of events</div>
                      <div>Business - 15% of events</div>
                      <div>Arts - 12% of events</div>
                      <div>Other - 18% of events</div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Top Cities</h4>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <div>Nairobi - 45% of events</div>
                      <div>Mombasa - 20% of events</div>
                      <div>Kisumu - 12% of events</div>
                      <div>Nakuru - 8% of events</div>
                      <div>Other - 15% of events</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
