import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertEventSchema, insertTicketTypeSchema, insertOrderSchema, insertOrderItemSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Public event routes
  app.get('/api/events', async (req, res) => {
    try {
      const { category, location, startDate, endDate, search } = req.query;
      
      const filters: any = {};
      if (category) filters.category = category as string;
      if (location) filters.location = location as string;
      if (startDate) filters.startDate = new Date(startDate as string);
      if (endDate) filters.endDate = new Date(endDate as string);
      if (search) filters.search = search as string;

      const events = await storage.getEvents(filters);
      res.json(events);
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ message: "Failed to fetch events" });
    }
  });

  app.get('/api/events/:id', async (req, res) => {
    try {
      const event = await storage.getEventById(req.params.id);
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }
      res.json(event);
    } catch (error) {
      console.error("Error fetching event:", error);
      res.status(500).json({ message: "Failed to fetch event" });
    }
  });

  // Protected event routes for organizers
  app.post('/api/events', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || (user.role !== "organizer" && user.role !== "admin")) {
        return res.status(403).json({ message: "Unauthorized - Organizer access required" });
      }

      const eventData = insertEventSchema.parse({
        ...req.body,
        organizerId: userId,
      });

      const event = await storage.createEvent(eventData);
      res.json(event);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid event data", errors: error.errors });
      }
      console.error("Error creating event:", error);
      res.status(500).json({ message: "Failed to create event" });
    }
  });

  app.put('/api/events/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const event = await storage.getEventById(req.params.id);
      
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }

      if (user?.role !== "admin" && event.organizerId !== userId) {
        return res.status(403).json({ message: "Unauthorized - Can only edit your own events" });
      }

      const eventData = insertEventSchema.partial().parse(req.body);
      const updatedEvent = await storage.updateEvent(req.params.id, eventData);
      res.json(updatedEvent);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid event data", errors: error.errors });
      }
      console.error("Error updating event:", error);
      res.status(500).json({ message: "Failed to update event" });
    }
  });

  app.delete('/api/events/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const event = await storage.getEventById(req.params.id);
      
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }

      if (user?.role !== "admin" && event.organizerId !== userId) {
        return res.status(403).json({ message: "Unauthorized - Can only delete your own events" });
      }

      await storage.deleteEvent(req.params.id);
      res.json({ message: "Event deleted successfully" });
    } catch (error) {
      console.error("Error deleting event:", error);
      res.status(500).json({ message: "Failed to delete event" });
    }
  });

  app.get('/api/organizer/events', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const events = await storage.getEventsByOrganizer(userId);
      res.json(events);
    } catch (error) {
      console.error("Error fetching organizer events:", error);
      res.status(500).json({ message: "Failed to fetch organizer events" });
    }
  });

  // Ticket type routes
  app.post('/api/events/:eventId/ticket-types', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const event = await storage.getEventById(req.params.eventId);
      
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }

      if (user?.role !== "admin" && event.organizerId !== userId) {
        return res.status(403).json({ message: "Unauthorized - Can only add tickets to your own events" });
      }

      const ticketTypeData = insertTicketTypeSchema.parse({
        ...req.body,
        eventId: req.params.eventId,
      });

      const ticketType = await storage.createTicketType(ticketTypeData);
      res.json(ticketType);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid ticket type data", errors: error.errors });
      }
      console.error("Error creating ticket type:", error);
      res.status(500).json({ message: "Failed to create ticket type" });
    }
  });

  // Order routes
  app.post('/api/orders', async (req, res) => {
    try {
      const orderSchema = insertOrderSchema.extend({
        items: z.array(z.object({
          ticketTypeId: z.string(),
          quantity: z.number().min(1),
          unitPrice: z.string(),
        })),
      });

      const { items, ...orderData } = orderSchema.parse(req.body);
      
      // Calculate total amount
      const totalAmount = items.reduce((sum, item) => sum + (parseFloat(item.unitPrice) * item.quantity), 0);
      
      const order = await storage.createOrder({
        ...orderData,
        totalAmount: totalAmount.toString(),
      });

      // Create order items
      const orderItems = items.map(item => ({
        orderId: order.id,
        ticketTypeId: item.ticketTypeId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: (parseFloat(item.unitPrice) * item.quantity).toString(),
      }));

      await storage.createOrderItems(orderItems);

      // Create individual tickets for each order item
      for (const item of orderItems) {
        await storage.createTickets(item.orderId!, item.quantity);
      }

      const fullOrder = await storage.getOrderById(order.id);
      res.json(fullOrder);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid order data", errors: error.errors });
      }
      console.error("Error creating order:", error);
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  app.get('/api/orders/:id', async (req, res) => {
    try {
      const order = await storage.getOrderById(req.params.id);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      console.error("Error fetching order:", error);
      res.status(500).json({ message: "Failed to fetch order" });
    }
  });

  app.put('/api/orders/:id/payment', async (req, res) => {
    try {
      const { status } = req.body;
      if (!["pending", "completed", "failed"].includes(status)) {
        return res.status(400).json({ message: "Invalid payment status" });
      }

      const order = await storage.updateOrderPaymentStatus(req.params.id, status);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      res.json(order);
    } catch (error) {
      console.error("Error updating payment status:", error);
      res.status(500).json({ message: "Failed to update payment status" });
    }
  });

  app.get('/api/user/orders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const orders = await storage.getOrdersByUser(userId);
      res.json(orders);
    } catch (error) {
      console.error("Error fetching user orders:", error);
      res.status(500).json({ message: "Failed to fetch user orders" });
    }
  });

  // Analytics routes
  app.get('/api/events/:id/analytics', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const event = await storage.getEventById(req.params.id);
      
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }

      if (user?.role !== "admin" && event.organizerId !== userId) {
        return res.status(403).json({ message: "Unauthorized - Can only view analytics for your own events" });
      }

      const analytics = await storage.getEventAnalytics(req.params.id);
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching event analytics:", error);
      res.status(500).json({ message: "Failed to fetch event analytics" });
    }
  });

  app.get('/api/organizer/analytics', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const analytics = await storage.getOrganizerAnalytics(userId);
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching organizer analytics:", error);
      res.status(500).json({ message: "Failed to fetch organizer analytics" });
    }
  });

  app.get('/api/admin/analytics', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.role !== "admin") {
        return res.status(403).json({ message: "Unauthorized - Admin access required" });
      }

      const analytics = await storage.getAdminAnalytics();
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching admin analytics:", error);
      res.status(500).json({ message: "Failed to fetch admin analytics" });
    }
  });

  // Admin routes
  app.put('/api/admin/users/:id/role', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.role !== "admin") {
        return res.status(403).json({ message: "Unauthorized - Admin access required" });
      }

      const { role } = req.body;
      if (!["attendee", "organizer", "admin"].includes(role)) {
        return res.status(400).json({ message: "Invalid role" });
      }

      // This would need to be implemented in storage
      res.json({ message: "Role updated successfully" });
    } catch (error) {
      console.error("Error updating user role:", error);
      res.status(500).json({ message: "Failed to update user role" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
