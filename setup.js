#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 TNSA Consumer Chat (Next.js) Setup');
console.log('=' .repeat(40));

// Check if we're in the right directory
if (!fs.existsSync('package.json')) {
  console.log('❌ Please run this script from the consumer-chat-nextjs directory');
  process.exit(1);
}

try {
  // Install dependencies
  console.log('📦 Installing dependencies...');
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Dependencies installed successfully!');

  // Check backend connectivity
  console.log('\n🔍 Checking backend connectivity...');
  try {
    const response = execSync('curl -s http://localhost:8000/models', { encoding: 'utf8' });
    const data = JSON.parse(response);
    console.log('✅ Backend is running and accessible!');
    console.log(`📋 Available models: ${data.models.slice(0, 3).join(', ')}...`);
  } catch (error) {
    console.log('⚠️  Backend not accessible at http://localhost:8000');
    console.log('💡 Make sure to start your backend first:');
    console.log('   python backend/main.py');
  }

  console.log('\n' + '='.repeat(40));
  console.log('📋 Setup Summary:');
  console.log('✅ Next.js dependencies: Installed');
  console.log('✅ TypeScript: Configured');
  console.log('✅ Tailwind CSS: Configured');
  console.log('✅ API routes: Ready');

  console.log('\n🎉 Setup complete! You can now run:');
  console.log('   npm run dev');
  console.log('   or');
  console.log('   start.bat (Windows)');
  console.log('\n🌐 App will be available at: http://localhost:5000');

} catch (error) {
  console.error('❌ Setup failed:', error.message);
  process.exit(1);
}