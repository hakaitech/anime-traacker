const db = require('./src/database/database');

async function seedInitialData() {
  console.log('🌱 Seeding initial data...');
  
  try {
    // Initialize database first
    await db.initialize();
    
    // Add some sample anime data
    const sampleAnime = [
      {
        mal_id: 1,
        title: "Cowboy Bebop",
        title_english: "Cowboy Bebop",
        type: "TV",
        episodes: 26,
        status: "Finished Airing",
        score: 8.75,
        rank: 28,
        popularity: 43,
        synopsis: "In the year 2071, humanity has colonized several of the planets...",
        image_url: "https://cdn.myanimelist.net/images/anime/4/19644.jpg",
        year: 1998,
        season: "spring"
      },
      {
        mal_id: 5,
        title: "Fullmetal Alchemist: Brotherhood",
        title_english: "Fullmetal Alchemist: Brotherhood",
        type: "TV",
        episodes: 64,
        status: "Finished Airing",
        score: 9.1,
        rank: 1,
        popularity: 3,
        synopsis: "After a horrific alchemy experiment goes wrong...",
        image_url: "https://cdn.myanimelist.net/images/anime/1223/96541.jpg",
        year: 2009,
        season: "spring"
      },
      {
        mal_id: 16498,
        title: "Attack on Titan",
        title_english: "Attack on Titan",
        type: "TV",
        episodes: 25,
        status: "Finished Airing",
        score: 8.54,
        rank: 49,
        popularity: 1,
        synopsis: "Centuries ago, mankind was slaughtered to near extinction...",
        image_url: "https://cdn.myanimelist.net/images/anime/10/47347.jpg",
        year: 2013,
        season: "spring"
      }
    ];

    for (const anime of sampleAnime) {
      await db.run(`
        INSERT OR REPLACE INTO anime (
          mal_id, title, title_english, type, episodes, status, score, rank, popularity,
          synopsis, image_url, year, season, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      `, [
        anime.mal_id, anime.title, anime.title_english, anime.type, anime.episodes,
        anime.status, anime.score, anime.rank, anime.popularity, anime.synopsis,
        anime.image_url, anime.year, anime.season
      ]);
    }

    // Add some sample manga data
    const sampleManga = [
      {
        mal_id: 2,
        title: "Berserk",
        title_english: "Berserk",
        type: "Manga",
        chapters: null,
        volumes: null,
        status: "Publishing",
        score: 9.46,
        rank: 1,
        popularity: 14,
        synopsis: "Guts, a former mercenary now known as the 'Black Swordsman'...",
        image_url: "https://cdn.myanimelist.net/images/manga/1/157931.jpg"
      },
      {
        mal_id: 13,
        title: "One Piece",
        title_english: "One Piece",
        type: "Manga",
        chapters: null,
        volumes: null,
        status: "Publishing",
        score: 9.21,
        rank: 2,
        popularity: 1,
        synopsis: "Gol D. Roger was known as the 'Pirate King'...",
        image_url: "https://cdn.myanimelist.net/images/manga/3/55539.jpg"
      }
    ];

    for (const manga of sampleManga) {
      await db.run(`
        INSERT OR REPLACE INTO manga (
          mal_id, title, title_english, type, chapters, volumes, status, score, rank,
          popularity, synopsis, image_url, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      `, [
        manga.mal_id, manga.title, manga.title_english, manga.type, manga.chapters,
        manga.volumes, manga.status, manga.score, manga.rank, manga.popularity,
        manga.synopsis, manga.image_url
      ]);
    }

    console.log('✅ Initial data seeded successfully!');
    console.log(`📺 Added ${sampleAnime.length} anime entries`);
    console.log(`📚 Added ${sampleManga.length} manga entries`);
    
  } catch (error) {
    console.error('❌ Error seeding data:', error);
  } finally {
    db.close();
  }
}

if (require.main === module) {
  seedInitialData();
}

module.exports = { seedInitialData };
