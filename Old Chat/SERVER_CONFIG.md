# Server Configuration Guide

This project is configured to run on different ports for development and production environments.

## Port Configuration

- **Development Server**: `http://localhost:3001`
- **Production Server**: `http://localhost:5000`

## Available Scripts

### Development
```bash
# Start development server on port 3001
npm run dev

# Configure development environment
npm run config:dev
```

### Production
```bash
# Build the application
npm run build

# Start production server on port 5000
npm run start

# Configure production environment
npm run config:prod
```

### Additional Scripts
```bash
# Show server information
npm run server:info

# Start development server with production build
npm run dev:prod

# Start production server on development port (3001)
npm run start:dev
```

## Environment Variables

### Development (.env.local)
- `NODE_ENV=development`
- `PORT=3001`
- `NEXT_PUBLIC_DEBUG_MODE=true`
- `NEXT_PUBLIC_SHOW_INDEPENDENCE_DIALOG=true`

### Production (.env.production)
- `NODE_ENV=production`
- `PORT=5000`
- `NEXT_PUBLIC_DEBUG_MODE=false`
- `NEXT_PUBLIC_SHOW_INDEPENDENCE_DIALOG=false`

## Features by Environment

### Development (Port 3001)
- Hot reload enabled
- Debug mode active
- Independence Day dialog shows for demo
- Detailed error messages
- Source maps enabled

### Production (Port 5000)
- Optimized build
- Compressed assets
- Error boundaries
- Performance monitoring
- Security headers

## Quick Start

1. **Development**:
   ```bash
   npm run dev
   # Opens http://localhost:3001
   ```

2. **Production**:
   ```bash
   npm run build
   npm run start
   # Opens http://localhost:5000
   ```

## Backend Integration

Both environments connect to the backend server at `http://localhost:8000` through the `/api/backend/*` proxy.

## Troubleshooting

If you encounter port conflicts:

1. Check if ports are in use:
   ```bash
   # Windows
   netstat -ano | findstr :3001
   netstat -ano | findstr :5000
   
   # Linux/Mac
   lsof -i :3001
   lsof -i :5000
   ```

2. Kill processes if needed:
   ```bash
   # Windows
   taskkill /PID <PID> /F
   
   # Linux/Mac
   kill -9 <PID>
   ```

3. Use alternative ports:
   ```bash
   # Custom development port
   next dev -p 3002
   
   # Custom production port
   next start -p 5001
   ```