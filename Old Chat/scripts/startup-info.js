#!/usr/bin/env node

const package = require('../package.json')

console.log(`
🚀 ${package.name} v${package.version}

📍 Server Configuration:
   Development: http://localhost:3001 (npm run dev)
   Production:  http://localhost:5000 (npm run start)

🔧 Environment: ${process.env.NODE_ENV || 'development'}
🌐 Current Port: ${process.env.PORT || 'default'}

📋 Available Commands:
   npm run dev         - Start development server (port 3001)
   npm run build       - Build for production
   npm run start       - Start production server (port 5000)
   npm run check-ports - Check port availability
   npm run server:info - Show server information

🎨 Indian Theme Features:
   ✨ Cultural colors (Saffron, Green, Blue)
   🇮🇳 Independence Day celebration
   🎭 Warli-inspired patterns
   🌟 Indian AI model integration

Happy coding! 🎉
`)

// Show environment-specific features
if (process.env.NODE_ENV === 'development') {
  console.log('🔧 Development Features:')
  console.log('   - Hot reload enabled')
  console.log('   - Debug mode active')
  console.log('   - Independence Day dialog demo')
  console.log('')
} else if (process.env.NODE_ENV === 'production') {
  console.log('🚀 Production Features:')
  console.log('   - Optimized build')
  console.log('   - Compressed assets')
  console.log('   - Performance monitoring')
  console.log('')
}