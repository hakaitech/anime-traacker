#!/usr/bin/env node

const axios = require('axios');

const API_BASE = 'http://localhost:3000/api';

async function demoAPI() {
  console.log('🎬 Anime & Manga Tracker API Demo\n');
  
  try {
    // Health check
    console.log('1. 🏥 Health Check');
    const health = await axios.get('http://localhost:3000/health');
    console.log(`   Status: ${health.data.status}`);
    console.log(`   Version: ${health.data.version}\n`);

    // Get popular anime
    console.log('2. 📺 Popular Anime');
    const popularAnime = await axios.get(`${API_BASE}/anime/popular?limit=5`);
    console.log(`   Found ${popularAnime.data.anime.length} anime:`);
    popularAnime.data.anime.forEach((anime, i) => {
      console.log(`   ${i + 1}. ${anime.title} (Score: ${anime.score || 'N/A'})`);
    });
    console.log();

    // Get top manga
    console.log('3. 📚 Top Manga');
    const topManga = await axios.get(`${API_BASE}/manga/top?limit=5`);
    console.log(`   Found ${topManga.data.manga.length} manga:`);
    topManga.data.manga.forEach((manga, i) => {
      console.log(`   ${i + 1}. ${manga.title} (Score: ${manga.score || 'N/A'})`);
    });
    console.log();

    // Search functionality
    console.log('4. 🔍 Search Example');
    const searchResults = await axios.get(`${API_BASE}/anime/search?q=attack&limit=3`);
    console.log(`   Search for "attack" found ${searchResults.data.anime.length} results:`);
    searchResults.data.anime.forEach((anime, i) => {
      console.log(`   ${i + 1}. ${anime.title}`);
    });
    console.log();

    // User registration demo
    console.log('5. 👤 User Registration Demo');
    try {
      const newUser = await axios.post(`${API_BASE}/auth/register`, {
        username: `demo_user_${Date.now()}`,
        email: `demo${Date.now()}@example.com`,
        password: 'demopassword123'
      });
      console.log(`   ✅ User created: ${newUser.data.user.username}`);
      
      const token = newUser.data.token;
      
      // Add anime to list
      console.log('6. 📝 Adding Anime to User List');
      if (popularAnime.data.anime.length > 0) {
        const firstAnime = popularAnime.data.anime[0];
        await axios.post(`${API_BASE}/lists/anime`, {
          anime_id: firstAnime.id,
          status: 'watching',
          score: 8,
          episodes_watched: 5
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log(`   ✅ Added "${firstAnime.title}" to watchlist`);
      }

      // Get user stats
      console.log('7. 📊 User Statistics');
      const stats = await axios.get(`${API_BASE}/lists/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('   Anime stats:', stats.data.anime);
      console.log('   Manga stats:', stats.data.manga);

    } catch (authError) {
      console.log(`   ⚠️  Auth demo skipped: ${authError.response?.data?.error || authError.message}`);
    }

    console.log('\n🎉 Demo completed successfully!');
    console.log('\n📖 API Documentation:');
    console.log('   - GET /api/anime/popular - Popular anime');
    console.log('   - GET /api/anime/top - Top rated anime');
    console.log('   - GET /api/anime/search?q=term - Search anime');
    console.log('   - GET /api/manga/popular - Popular manga');
    console.log('   - GET /api/manga/top - Top rated manga');
    console.log('   - POST /api/auth/register - Register user');
    console.log('   - POST /api/auth/login - Login user');
    console.log('   - POST /api/lists/anime - Add anime to list (auth required)');
    console.log('   - GET /api/lists/stats - Get user stats (auth required)');

  } catch (error) {
    console.error('❌ Demo failed:', error.response?.data || error.message);
    console.log('\n💡 Make sure the server is running with: node src/server.js');
  }
}

if (require.main === module) {
  demoAPI();
}

module.exports = { demoAPI };
