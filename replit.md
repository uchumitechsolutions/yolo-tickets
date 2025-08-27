# Overview

YoloTickets is a comprehensive event ticketing platform built for the Kenyan market. The application enables users to discover, book, and manage event tickets while providing organizers with tools to create and manage events. The platform supports secure payment processing through M-Pesa and Visa, making it accessible to a wide range of users.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend is built using React with TypeScript, leveraging modern web development practices:

- **React Router**: Uses Wouter for lightweight client-side routing
- **State Management**: Combines React Query for server state and Zustand for client state (cart management)
- **UI Components**: Built with Radix UI primitives and styled with Tailwind CSS using the shadcn/ui design system
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Responsive Design**: Mobile-first approach with Tailwind CSS breakpoints

The architecture follows a component-based structure with clear separation between pages, components, and utilities. The UI design system provides consistent styling across the application with support for both light and dark themes.

## Backend Architecture

The backend uses a modern Node.js stack with Express:

- **Framework**: Express.js with TypeScript for type safety
- **API Design**: RESTful endpoints with proper HTTP status codes and error handling
- **Middleware**: Custom logging, authentication, and error handling middleware
- **Development Setup**: Vite for development server with HMR support

The server follows a modular structure with separate concerns for routing, storage, and authentication, making it maintainable and scalable.

## Database Architecture

The application uses PostgreSQL with Drizzle ORM:

- **ORM**: Drizzle ORM for type-safe database operations and migrations
- **Schema Design**: Relational database with proper foreign key relationships
- **Core Tables**: Users, events, ticket types, orders, order items, tickets, and sessions
- **Data Validation**: Zod schemas for runtime validation that integrate with the database schema

The database design supports multi-tenancy through user roles (attendee, organizer, admin) and maintains data integrity through proper relationships and constraints.

## Authentication System

Authentication is handled through Replit's OpenID Connect integration:

- **Provider**: Replit OIDC for seamless authentication in the Replit environment
- **Session Management**: PostgreSQL-backed sessions with connect-pg-simple
- **Security**: HTTP-only cookies with secure flags and proper CSRF protection
- **Authorization**: Role-based access control with middleware protection

## Payment Integration

The platform supports multiple payment methods for the Kenyan market:

- **M-Pesa Integration**: Mobile money payments for local users
- **Visa Processing**: Credit card payments for international users
- **Order Management**: Complete order lifecycle with proper transaction handling

# External Dependencies

## Core Framework Dependencies
- **React 18**: Frontend framework with modern hooks and concurrent features
- **Express.js**: Backend web framework for Node.js
- **TypeScript**: Type safety across the entire application stack

## Database and ORM
- **PostgreSQL**: Primary database (configured for Neon serverless)
- **Drizzle ORM**: Type-safe database operations and schema management
- **Neon Database**: Serverless PostgreSQL hosting

## Authentication
- **Replit Auth**: OpenID Connect integration for user authentication
- **Passport.js**: Authentication middleware strategy
- **connect-pg-simple**: PostgreSQL session store

## UI and Styling
- **Radix UI**: Headless UI components for accessibility
- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: Pre-built component library
- **Lucide React**: Icon library

## State Management and Data Fetching
- **TanStack React Query**: Server state management and caching
- **Zustand**: Client-side state management for shopping cart
- **React Hook Form**: Form state management with validation

## Validation and Schemas
- **Zod**: Runtime type validation and schema definition
- **@hookform/resolvers**: Integration between React Hook Form and Zod

## Development Tools
- **Vite**: Build tool and development server
- **ESBuild**: Fast JavaScript bundler for production
- **PostCSS**: CSS processing and autoprefixing

## Payment Processing
- **M-Pesa API**: Mobile money payment integration
- **Stripe/Visa**: Credit card payment processing

## Utilities
- **date-fns**: Date manipulation and formatting
- **clsx**: Conditional CSS class composition
- **class-variance-authority**: Component variant management