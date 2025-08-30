#!/usr/bin/env node

const fs = require('fs')
const path = require('path')

const environment = process.argv[2] || 'development'

const configs = {
  development: {
    port: 3001,
    env: 'development',
    debug: true,
    description: 'Development server with hot reload and debugging'
  },
  production: {
    port: 5000,
    env: 'production',
    debug: false,
    description: 'Production server optimized for performance'
  }
}

const config = configs[environment]

if (!config) {
  console.error(`❌ Unknown environment: ${environment}`)
  console.log('Available environments: development, production')
  process.exit(1)
}

console.log(`🚀 Configuring ${environment} environment`)
console.log(`📍 Port: ${config.port}`)
console.log(`🔧 Environment: ${config.env}`)
console.log(`🐛 Debug mode: ${config.debug}`)
console.log(`📝 ${config.description}`)

// Environment variables are now managed by .env.development and .env.production files.
// This script now only logs the configuration for clarity.
console.log('✅ Environment configured. Using .env files for variables.')

module.exports = config