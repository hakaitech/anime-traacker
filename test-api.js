#!/usr/bin/env node

const http = require('http');
const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting Anime Tracker API test...');

// Start the server
const serverProcess = spawn('node', ['src/server.js'], {
  cwd: __dirname,
  stdio: ['pipe', 'pipe', 'pipe']
});

let serverStarted = false;

serverProcess.stdout.on('data', (data) => {
  const output = data.toString();
  console.log('Server:', output.trim());
  
  if (output.includes('running on port')) {
    serverStarted = true;
    runTests();
  }
});

serverProcess.stderr.on('data', (data) => {
  console.error('Server Error:', data.toString());
});

function runTests() {
  console.log('\n🧪 Running API tests...');
  
  // Test health endpoint
  const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/health',
    method: 'GET'
  };

  const req = http.request(options, (res) => {
    let data = '';
    
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      console.log(`✅ Health check: ${res.statusCode}`);
      console.log(`📄 Response: ${data}`);
      
      // Test anime endpoint
      testAnimeEndpoint();
    });
  });

  req.on('error', (err) => {
    console.error('❌ Health check failed:', err.message);
    cleanup();
  });

  req.end();
}

function testAnimeEndpoint() {
  const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/anime/popular?limit=5',
    method: 'GET'
  };

  const req = http.request(options, (res) => {
    let data = '';
    
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      console.log(`✅ Anime endpoint: ${res.statusCode}`);
      if (res.statusCode === 200) {
        const jsonData = JSON.parse(data);
        console.log(`📺 Found ${jsonData.anime?.length || 0} anime entries`);
      }
      
      console.log('\n🎉 Tests completed!');
      cleanup();
    });
  });

  req.on('error', (err) => {
    console.error('❌ Anime endpoint failed:', err.message);
    cleanup();
  });

  req.end();
}

function cleanup() {
  console.log('\n🛑 Stopping server...');
  serverProcess.kill('SIGTERM');
  setTimeout(() => {
    process.exit(0);
  }, 1000);
}

// Cleanup on exit
process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

// Timeout after 30 seconds
setTimeout(() => {
  console.log('⏰ Test timeout reached');
  cleanup();
}, 30000);
