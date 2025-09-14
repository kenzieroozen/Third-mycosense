# Overview

Mycosense is a modern environmental analysis web application that combines soil contamination monitoring with data visualization. The application allows users to upload CSV files containing soil sensor data (voltage and pollutant measurements with coordinates) and provides comprehensive analysis through interactive charts, heatmaps, and AI-powered insights. Built with a full-stack architecture using React/TypeScript frontend and Express.js backend, the system replaces traditional InfluxDB/Grafana setups with a streamlined PostgreSQL-based data pipeline optimized for environmental research workflows.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client uses a modern React architecture with TypeScript, built using Vite for development and bundling. The UI is constructed with shadcn/ui components and Tailwind CSS for styling, implementing a dark-themed design system with glassmorphism effects. The application follows a component-based architecture with separate pages for dashboard, upload, heatmap visualization, analytics, and insights. State management is handled through TanStack Query for server state and local React state for UI interactions.

## Backend Architecture
The server implements a RESTful API using Express.js with TypeScript, following a modular route-based architecture. The application uses a storage abstraction layer that interfaces with PostgreSQL through Drizzle ORM, providing type-safe database operations. File uploads are handled through multer middleware with CSV parsing capabilities, and the system includes comprehensive error handling and request logging.

## Authentication System
Authentication is implemented using Replit's OpenID Connect (OIDC) integration with Passport.js strategies. The system maintains user sessions through PostgreSQL-backed session storage using connect-pg-simple, ensuring secure authentication state management. User profiles include basic information (name, email, profile image) with automatic session management and logout capabilities.

## Data Processing Pipeline
CSV files are processed server-side with validation and parsing logic that extracts coordinate data (x, y), voltage readings, and pollutant concentrations. The system calculates risk levels based on voltage and pollutant thresholds, categorizing readings as safe, moderate, or high risk. Processed data is stored in structured tables linking uploads to individual data points with metadata tracking.

## Database Schema
The PostgreSQL database uses a relational schema with users, soil_data_uploads, and soil_data_points tables. The schema includes session storage for authentication, user profile management, and hierarchical data organization linking uploads to their constituent measurement points. All tables include proper indexing and foreign key relationships for data integrity.

## Visualization Components
The frontend implements data visualization through modular chart components designed for heatmap rendering, analytics displays, and statistical summaries. Components are built to handle real-time data updates and provide interactive filtering capabilities. The visualization system supports multiple chart types including heatmaps for spatial data, trend lines for temporal analysis, and bar charts for risk distribution.

# External Dependencies

## Database Services
- **Neon PostgreSQL**: Serverless PostgreSQL database with connection pooling via @neondatabase/serverless
- **Drizzle ORM**: Type-safe database operations with schema management and migrations

## Authentication Services
- **Replit OIDC**: OpenID Connect integration for user authentication and authorization
- **Passport.js**: Authentication middleware with session management

## Frontend Libraries
- **React Ecosystem**: React 18 with TypeScript, Wouter for routing, TanStack Query for data fetching
- **UI Framework**: shadcn/ui component library with Radix UI primitives and Tailwind CSS styling
- **Development Tools**: Vite build system with hot module replacement and development plugins

## File Processing
- **Multer**: Multipart form handling for CSV file uploads with memory storage
- **CSV Parser**: CSV-parse library for processing uploaded soil data files

## Development Infrastructure
- **TypeScript**: Full type safety across frontend and backend with shared schema definitions
- **ESBuild**: Production bundling for server-side code compilation