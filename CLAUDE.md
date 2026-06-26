# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Build & Development
- `npm run dev` - Start development server with Vite
- `npm run build` - Build production bundle
- `npm run preview` - Preview production build locally
- `npm run lint` - Run ESLint on all files
- `npm start` - Start production Express server (serves built files)

### Deployment
- `npm run heroku-postbuild` - Heroku build hook that installs dependencies and builds

## Application Architecture

This is a React-based fuel order management system for gas stations. The application allows clients to submit fuel delivery requests through a web interface.

### Core Architecture
- **Frontend**: React 19 + Vite with SPA routing
- **Backend**: Express 5 server (production) serving static files
- **Deployment**: Heroku-ready with Procfile
- **External API**: Posts orders to Railway-hosted webhook service

### Key Components Structure

#### Main Application Flow
- `src/App.jsx` - Root component that renders the main form
- `src/components/GasOrderForm.jsx` - Primary form component handling all order logic
- Client data loaded from `/public/clientes.json` via fetch API
- Form submissions sent to external webhook API

#### Data Management
- **Client Data**: `clientes.json` contains client configurations with stations and groups
- **Terminal Data**: Terminal options loaded from same JSON file
- **Form State**: Complex conditional form with dynamic field visibility
- **URL Parameters**: Client ID passed via query string (`?id=clientId`)

### Key Features
- **Dynamic Form Fields**: Form structure changes based on trailer type selection
- **Client-Specific Stations**: Each client has predefined gas stations
- **FCA Toggle**: Special handling for FCA (Free Carrier Alongside) orders
- **Dual-Compartment Support**: Full and shared trailer types support two fuel types
- **Date Validation**: Delivery/pickup dates must be today or future
- **Order Confirmation**: SweetAlert2 modal with order summary before submission

### External Dependencies
- **UI Components**: SweetAlert2 for modals, react-switch for toggles
- **HTTP Client**: Axios for API calls
- **Styling**: Custom CSS with responsive grid layout
- **Icons**: Lucide React (installed but not visibly used in main component)

### Client Configuration Format
Each client in `clientes.json` has:
- `id`: Unique encoded identifier used in URLs
- `nombre`: Display name
- `grupo`: Business group classification
- `estaciones`: Array of gas station names (can be empty for FCA-only clients)

### Production Considerations
- Express server serves built static files from `dist/` directory
- Fallback routing handles SPA navigation
- Environment variables: `PORT` (defaults to 3000)
- Build outputs to `dist/` directory via Vite

### Development Notes
- Uses ES modules throughout (type: "module" in package.json)
- ESLint configured with React hooks and refresh plugins
- No TypeScript (pure JavaScript)
- Tailwind CSS configured but custom CSS used for main form
- No testing framework currently configured