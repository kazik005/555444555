# M-etod Finance Hub

## Overview

M-etod Finance Hub is a Russian-language financial portal built with React, Vite, and TypeScript. The platform provides financial offers (credit cards, loans), educational articles, a community forum, currency rates, and news aggregation. It uses Blink SDK as its backend-as-a-service for authentication, database operations, and content management.

The project targets Russian users seeking financial products and information, featuring an admin panel for content management, AI-powered content generation, and news parsing capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Framework
- **React 18+ with TypeScript** - Component-based SPA architecture
- **Vite 7** - Build tool and dev server configured on port 3000
- **React Router** - Client-side routing with protected routes for admin access

### Styling System
- **Tailwind CSS** with CSS variables for theming (light/dark mode support)
- **shadcn/ui** - Pre-configured component library using Radix UI primitives
- **class-variance-authority** - Variant-based component styling
- CSS variables defined in `src/index.css` for consistent theming

### State Management
- **React Context** - AuthContext for user authentication state
- **Local component state** - useState/useEffect for data fetching patterns

### Backend Integration
- **Blink SDK** (`@blinkdotnew/sdk`) - Handles all backend operations:
  - Authentication (headless mode with email/password)
  - Database CRUD operations via `blink.db.*` collections
  - Role-based permissions (admin/user roles)

### Database Collections (via Blink)
- `articles` - Blog posts and educational content
- `offers` - Financial product listings
- `categories` - Content categorization
- `currencyRates` - Currency exchange rates
- `newsletterSubscriptions` - Email subscriptions
- Forum-related collections for community features

### Routing Structure
- `/` - Homepage with featured content
- `/offers` - Financial offers catalog
- `/articles` - Blog/articles listing
- `/news` - News aggregation
- `/forum` - Community discussions
- `/rates` - Currency rates
- `/admin/*` - Protected admin panel (categories, offers, articles, AI generation, news parser)

### Authentication Flow
- Email/password authentication via Blink SDK
- Admin role determined by email match or custom logic in AuthContext
- Protected routes redirect unauthenticated users to homepage

### Build & Deployment
- Static SPA build via `vite build`
- Output to `dist/` folder
- Supports deployment to Blink hosting, Netlify, Vercel, or self-hosted

## External Dependencies

### Backend Services
- **Blink SDK** - Primary BaaS for database, auth, and hosting
  - Project ID and publishable key via environment variables
  - `VITE_BLINK_PROJECT_ID` and `VITE_BLINK_PUBLISHABLE_KEY`

### UI Component Libraries
- **Radix UI** - Accessible primitives (dialog, dropdown, tabs, etc.)
- **Lucide React** - Icon library
- **Embla Carousel** - Carousel functionality
- **cmdk** - Command palette component

### Utilities
- **date-fns** - Date formatting with Russian locale support
- **react-hot-toast** - Toast notifications
- **react-hook-form** with **zod** - Form handling and validation
- **Framer Motion** - Animations

### Development Tools
- **ESLint** - JavaScript/TypeScript linting
- **Stylelint** - CSS linting
- Custom CSS variable validation scripts in `scripts/`

### Optional Integrations
- **IndexNow API** - SEO indexing (Yandex/Bing) - partially implemented in `src/lib/seo.ts`
- **Three.js** (@react-three/fiber, @react-three/drei) - 3D graphics capability