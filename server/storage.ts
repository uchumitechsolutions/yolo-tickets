import {
  users,
  events,
  ticketTypes,
  orders,
  orderItems,
  tickets,
  type User,
  type UpsertUser,
  type Event,
  type InsertEvent,
  type EventWithTicketTypes,
  type TicketType,
  type InsertTicketType,
  type Order,
  type InsertOrder,
  type OrderWithItems,
  type InsertOrderItem,
  type Ticket,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, ilike, gte, lte, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (for local auth)
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: UpsertUser): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Event operations
  getEvents(filters?: {
    category?: string;
    location?: string;
    startDate?: Date;
    endDate?: Date;
    search?: string;
  }): Promise<EventWithTicketTypes[]>;
  getEventById(id: string): Promise<EventWithTicketTypes | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: string, event: Partial<InsertEvent>): Promise<Event | undefined>;
  deleteEvent(id: string): Promise<void>;
  getEventsByOrganizer(organizerId: string): Promise<EventWithTicketTypes[]>;
  
  // Ticket type operations
  createTicketType(ticketType: InsertTicketType): Promise<TicketType>;
  updateTicketType(id: string, ticketType: Partial<InsertTicketType>): Promise<TicketType | undefined>;
  deleteTicketType(id: string): Promise<void>;
  
  // Order operations
  createOrder(order: InsertOrder): Promise<Order>;
  getOrderById(id: string): Promise<OrderWithItems | undefined>;
  getOrdersByUser(userId: string): Promise<OrderWithItems[]>;
  updateOrderPaymentStatus(id: string, status: string): Promise<Order | undefined>;
  
  // Order item operations
  createOrderItems(items: InsertOrderItem[]): Promise<void>;
  
  // Ticket operations
  createTickets(orderItemId: string, quantity: number): Promise<Ticket[]>;
  getTicketsByOrder(orderId: string): Promise<Ticket[]>;
  
  // Analytics
  getEventAnalytics(eventId: string): Promise<{
    totalSales: number;
    ticketsSold: number;
    revenue: number;
  }>;
  
  getOrganizerAnalytics(organizerId: string): Promise<{
    totalEvents: number;
    totalRevenue: number;
    totalTicketsSold: number;
  }>;
  
  getAdminAnalytics(): Promise<{
    totalUsers: number;
    totalEvents: number;
    totalOrders: number;
    totalRevenue: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(userData: UpsertUser): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Event operations
  async getEvents(filters?: {
    category?: string;
    location?: string;
    startDate?: Date;
    endDate?: Date;
    search?: string;
  }): Promise<EventWithTicketTypes[]> {
    const conditions = [eq(events.status, "active")];

    if (filters?.category) {
      conditions.push(eq(events.category, filters.category));
    }
    if (filters?.location) {
      conditions.push(ilike(events.location, `%${filters.location}%`));
    }
    if (filters?.startDate) {
      conditions.push(gte(events.startDate, filters.startDate));
    }
    if (filters?.endDate) {
      conditions.push(lte(events.endDate, filters.endDate));
    }
    if (filters?.search) {
      conditions.push(ilike(events.title, `%${filters.search}%`));
    }

    const results = await db
      .select()
      .from(events)
      .leftJoin(users, eq(events.organizerId, users.id))
      .leftJoin(ticketTypes, eq(events.id, ticketTypes.eventId))
      .where(and(...conditions))
      .orderBy(desc(events.startDate));

    // Group by event
    const eventMap = new Map<string, EventWithTicketTypes>();
    
    for (const row of results) {
      if (!eventMap.has(row.events.id)) {
        eventMap.set(row.events.id, {
          ...row.events,
          ticketTypes: [],
          organizer: row.users || undefined,
        });
      }
      
      if (row.ticket_types) {
        eventMap.get(row.events.id)!.ticketTypes.push(row.ticket_types);
      }
    }

    return Array.from(eventMap.values());
  }

  async getEventById(id: string): Promise<EventWithTicketTypes | undefined> {
    const results = await db
      .select()
      .from(events)
      .leftJoin(users, eq(events.organizerId, users.id))
      .leftJoin(ticketTypes, eq(events.id, ticketTypes.eventId))
      .where(eq(events.id, id));

    if (results.length === 0) return undefined;

    const event = results[0].events;
    const organizer = results[0].users;
    const allTicketTypes = results.map(r => r.ticket_types).filter(Boolean);

    return {
      ...event,
      ticketTypes: allTicketTypes.filter(t => t !== null),
      organizer: organizer || undefined,
    };
  }

  async createEvent(event: InsertEvent): Promise<Event> {
    const [newEvent] = await db.insert(events).values(event).returning();
    return newEvent;
  }

  async updateEvent(id: string, event: Partial<InsertEvent>): Promise<Event | undefined> {
    const [updatedEvent] = await db
      .update(events)
      .set({ ...event, updatedAt: new Date() })
      .where(eq(events.id, id))
      .returning();
    return updatedEvent;
  }

  async deleteEvent(id: string): Promise<void> {
    await db.update(events).set({ status: "cancelled" }).where(eq(events.id, id));
  }

  async getEventsByOrganizer(organizerId: string): Promise<EventWithTicketTypes[]> {
    const results = await db
      .select()
      .from(events)
      .leftJoin(ticketTypes, eq(events.id, ticketTypes.eventId))
      .where(eq(events.organizerId, organizerId))
      .orderBy(desc(events.createdAt));

    const eventMap = new Map<string, EventWithTicketTypes>();
    
    for (const row of results) {
      if (!eventMap.has(row.events.id)) {
        eventMap.set(row.events.id, {
          ...row.events,
          ticketTypes: [],
        });
      }
      
      if (row.ticket_types) {
        eventMap.get(row.events.id)!.ticketTypes.push(row.ticket_types);
      }
    }

    return Array.from(eventMap.values());
  }

  // Ticket type operations
  async createTicketType(ticketType: InsertTicketType): Promise<TicketType> {
    const [newTicketType] = await db.insert(ticketTypes).values(ticketType).returning();
    return newTicketType;
  }

  async updateTicketType(id: string, ticketType: Partial<InsertTicketType>): Promise<TicketType | undefined> {
    const [updatedTicketType] = await db
      .update(ticketTypes)
      .set(ticketType)
      .where(eq(ticketTypes.id, id))
      .returning();
    return updatedTicketType;
  }

  async deleteTicketType(id: string): Promise<void> {
    await db.delete(ticketTypes).where(eq(ticketTypes.id, id));
  }

  // Order operations
  async createOrder(order: InsertOrder): Promise<Order> {
    const [newOrder] = await db.insert(orders).values(order).returning();
    return newOrder;
  }

  async getOrderById(id: string): Promise<OrderWithItems | undefined> {
    const results = await db
      .select()
      .from(orders)
      .leftJoin(orderItems, eq(orders.id, orderItems.orderId))
      .leftJoin(ticketTypes, eq(orderItems.ticketTypeId, ticketTypes.id))
      .leftJoin(events, eq(ticketTypes.eventId, events.id))
      .leftJoin(tickets, eq(orderItems.id, tickets.orderItemId))
      .where(eq(orders.id, id));

    if (results.length === 0) return undefined;

    const order = results[0].orders;
    const itemMap = new Map<string, any>();

    for (const row of results) {
      if (row.order_items && !itemMap.has(row.order_items.id)) {
        itemMap.set(row.order_items.id, {
          ...row.order_items,
          ticketType: {
            ...row.ticket_types,
            event: row.events,
          },
          tickets: [],
        });
      }

      if (row.tickets && row.order_items) {
        itemMap.get(row.order_items.id).tickets.push(row.tickets);
      }
    }

    return {
      ...order,
      orderItems: Array.from(itemMap.values()),
    };
  }

  async getOrdersByUser(userId: string): Promise<OrderWithItems[]> {
    const results = await db
      .select()
      .from(orders)
      .leftJoin(orderItems, eq(orders.id, orderItems.orderId))
      .leftJoin(ticketTypes, eq(orderItems.ticketTypeId, ticketTypes.id))
      .leftJoin(events, eq(ticketTypes.eventId, events.id))
      .leftJoin(tickets, eq(orderItems.id, tickets.orderItemId))
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.createdAt));

    const orderMap = new Map<string, OrderWithItems>();

    for (const row of results) {
      if (!orderMap.has(row.orders.id)) {
        orderMap.set(row.orders.id, {
          ...row.orders,
          orderItems: [],
        });
      }

      const order = orderMap.get(row.orders.id)!;
      
      if (row.order_items) {
        let orderItem = order.orderItems.find(item => item.id === row.order_items!.id);
        
        if (!orderItem) {
          orderItem = {
            ...row.order_items,
            ticketType: {
              ...row.ticket_types!,
              event: row.events!,
            },
            tickets: [],
          };
          order.orderItems.push(orderItem);
        }

        if (row.tickets) {
          orderItem.tickets.push(row.tickets);
        }
      }
    }

    return Array.from(orderMap.values());
  }

  async updateOrderPaymentStatus(id: string, status: string): Promise<Order | undefined> {
    const [updatedOrder] = await db
      .update(orders)
      .set({ paymentStatus: status })
      .where(eq(orders.id, id))
      .returning();
    return updatedOrder;
  }

  // Order item operations
  async createOrderItems(items: InsertOrderItem[]): Promise<void> {
    await db.insert(orderItems).values(items);
  }

  // Ticket operations
  async createTickets(orderItemId: string, quantity: number): Promise<Ticket[]> {
    const ticketsToCreate = Array.from({ length: quantity }, () => ({
      orderItemId,
      qrCode: `YOLO-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`.toUpperCase(),
    }));

    const newTickets = await db.insert(tickets).values(ticketsToCreate).returning();
    return newTickets;
  }

  async getTicketsByOrder(orderId: string): Promise<Ticket[]> {
    const results = await db
      .select()
      .from(tickets)
      .leftJoin(orderItems, eq(tickets.orderItemId, orderItems.id))
      .where(eq(orderItems.orderId, orderId));

    return results.map(r => r.tickets);
  }

  // Analytics
  async getEventAnalytics(eventId: string): Promise<{
    totalSales: number;
    ticketsSold: number;
    revenue: number;
  }> {
    const [result] = await db
      .select({
        totalSales: sql<number>`COUNT(${orderItems.id})::int`,
        ticketsSold: sql<number>`SUM(${orderItems.quantity})::int`,
        revenue: sql<number>`SUM(${orderItems.totalPrice})::float`,
      })
      .from(orderItems)
      .leftJoin(ticketTypes, eq(orderItems.ticketTypeId, ticketTypes.id))
      .leftJoin(orders, eq(orderItems.orderId, orders.id))
      .where(and(
        eq(ticketTypes.eventId, eventId),
        eq(orders.paymentStatus, "completed")
      ));

    return {
      totalSales: result?.totalSales || 0,
      ticketsSold: result?.ticketsSold || 0,
      revenue: result?.revenue || 0,
    };
  }

  async getOrganizerAnalytics(organizerId: string): Promise<{
    totalEvents: number;
    totalRevenue: number;
    totalTicketsSold: number;
  }> {
    const [result] = await db
      .select({
        totalEvents: sql<number>`COUNT(DISTINCT ${events.id})::int`,
        totalRevenue: sql<number>`SUM(${orderItems.totalPrice})::float`,
        totalTicketsSold: sql<number>`SUM(${orderItems.quantity})::int`,
      })
      .from(events)
      .leftJoin(ticketTypes, eq(events.id, ticketTypes.eventId))
      .leftJoin(orderItems, eq(ticketTypes.id, orderItems.ticketTypeId))
      .leftJoin(orders, eq(orderItems.orderId, orders.id))
      .where(and(
        eq(events.organizerId, organizerId),
        eq(orders.paymentStatus, "completed")
      ));

    return {
      totalEvents: result?.totalEvents || 0,
      totalRevenue: result?.totalRevenue || 0,
      totalTicketsSold: result?.totalTicketsSold || 0,
    };
  }

  async getAdminAnalytics(): Promise<{
    totalUsers: number;
    totalEvents: number;
    totalOrders: number;
    totalRevenue: number;
  }> {
    const [userCount] = await db.select({ count: sql<number>`COUNT(*)::int` }).from(users);
    const [eventCount] = await db.select({ count: sql<number>`COUNT(*)::int` }).from(events).where(eq(events.status, "active"));
    const [orderStats] = await db
      .select({
        totalOrders: sql<number>`COUNT(*)::int`,
        totalRevenue: sql<number>`SUM(${orders.totalAmount})::float`,
      })
      .from(orders)
      .where(eq(orders.paymentStatus, "completed"));

    return {
      totalUsers: userCount?.count || 0,
      totalEvents: eventCount?.count || 0,
      totalOrders: orderStats?.totalOrders || 0,
      totalRevenue: orderStats?.totalRevenue || 0,
    };
  }
}

export const storage = new DatabaseStorage();
