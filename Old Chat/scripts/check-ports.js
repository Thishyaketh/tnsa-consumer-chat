#!/usr/bin/env node

const net = require('net')

function checkPort(port) {
  return new Promise((resolve) => {
    const server = net.createServer()
    
    server.listen(port, () => {
      server.once('close', () => {
        resolve(true) // Port is available
      })
      server.close()
    })
    
    server.on('error', () => {
      resolve(false) // Port is in use
    })
  })
}

async function checkPorts() {
  console.log('🔍 Checking port availability...\n')
  
  const ports = [
    { port: 3001, name: 'Development Server' },
    { port: 5000, name: 'Production Server' },
    { port: 8000, name: 'Backend Server' }
  ]
  
  for (const { port, name } of ports) {
    const available = await checkPort(port)
    const status = available ? '✅ Available' : '❌ In Use'
    const url = `http://localhost:${port}`
    
    console.log(`${status} - Port ${port} (${name})`)
    console.log(`         ${url}`)
    console.log('')
  }
  
  console.log('💡 Tips:')
  console.log('   - Development: npm run dev (port 3001)')
  console.log('   - Production:  npm run start (port 5000)')
  console.log('   - Backend should be running on port 8000')
}

checkPorts().catch(console.error)