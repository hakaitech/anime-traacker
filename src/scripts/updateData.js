const axios = require('axios');
const db = require('../database/database');

const JIKAN_BASE_URL = process.env.JIKAN_API_BASE || 'https://api.jikan.moe/v4';
const DELAY_BETWEEN_REQUESTS = 1000; // 1 second delay to respect rate limits

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

class DataUpdater {
  constructor() {
    this.isUpdating = false;
  }

  async fetchAnimeData(page = 1) {
    try {
      await delay(DELAY_BETWEEN_REQUESTS);
      const response = await axios.get(`${JIKAN_BASE_URL}/top/anime`, {
        params: { page, limit: 25 },
        timeout: 10000
      });
      
      return response.data;
    } catch (error) {
      console.error(`Error fetching anime page ${page}:`, error.message);
      return null;
    }
  }

  async fetchMangaData(page = 1) {
    try {
      await delay(DELAY_BETWEEN_REQUESTS);
      const response = await axios.get(`${JIKAN_BASE_URL}/top/manga`, {
        params: { page, limit: 25 },
        timeout: 10000
      });
      
      return response.data;
    } catch (error) {
      console.error(`Error fetching manga page ${page}:`, error.message);
      return null;
    }
  }

  async saveAnime(animeData) {
    const {
      mal_id,
      title,
      title_english,
      title_japanese,
      type,
      source,
      episodes,
      status,
      aired,
      duration,
      rating,
      score,
      scored_by,
      rank,
      popularity,
      synopsis,
      background,
      season,
      year,
      broadcast,
      producers,
      licensors,
      studios,
      genres,
      themes,
      demographics,
      images,
      trailer
    } = animeData;

    try {
      await db.run(`
        INSERT OR REPLACE INTO anime (
          mal_id, title, title_english, title_japanese, type, source, episodes, status,
          aired_from, aired_to, duration, rating, score, scored_by, rank, popularity,
          synopsis, background, season, year, broadcast_day, broadcast_time,
          producers, licensors, studios, genres, themes, demographics,
          image_url, trailer_url, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      `, [
        mal_id,
        title,
        title_english || null,
        title_japanese || null,
        type,
        source,
        episodes,
        status,
        aired?.from || null,
        aired?.to || null,
        duration,
        rating,
        score,
        scored_by,
        rank,
        popularity,
        synopsis,
        background,
        season,
        year,
        broadcast?.day || null,
        broadcast?.time || null,
        JSON.stringify(producers || []),
        JSON.stringify(licensors || []),
        JSON.stringify(studios || []),
        JSON.stringify(genres || []),
        JSON.stringify(themes || []),
        JSON.stringify(demographics || []),
        images?.jpg?.image_url || null,
        trailer?.url || null
      ]);

      return true;
    } catch (error) {
      console.error(`Error saving anime ${mal_id}:`, error.message);
      return false;
    }
  }

  async saveManga(mangaData) {
    const {
      mal_id,
      title,
      title_english,
      title_japanese,
      type,
      chapters,
      volumes,
      status,
      published,
      score,
      scored_by,
      rank,
      popularity,
      synopsis,
      background,
      authors,
      serializations,
      genres,
      themes,
      demographics,
      images
    } = mangaData;

    try {
      await db.run(`
        INSERT OR REPLACE INTO manga (
          mal_id, title, title_english, title_japanese, type, chapters, volumes, status,
          published_from, published_to, score, scored_by, rank, popularity,
          synopsis, background, authors, serializations, genres, themes, demographics,
          image_url, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      `, [
        mal_id,
        title,
        title_english || null,
        title_japanese || null,
        type,
        chapters,
        volumes,
        status,
        published?.from || null,
        published?.to || null,
        score,
        scored_by,
        rank,
        popularity,
        synopsis,
        background,
        JSON.stringify(authors || []),
        JSON.stringify(serializations || []),
        JSON.stringify(genres || []),
        JSON.stringify(themes || []),
        JSON.stringify(demographics || []),
        images?.jpg?.image_url || null
      ]);

      return true;
    } catch (error) {
      console.error(`Error saving manga ${mal_id}:`, error.message);
      return false;
    }
  }

  async updateAnimeData(maxPages = 10) {
    console.log('🎬 Starting anime data update...');
    let totalAnime = 0;
    let successfulSaves = 0;

    for (let page = 1; page <= maxPages; page++) {
      const data = await this.fetchAnimeData(page);
      
      if (!data || !data.data || data.data.length === 0) {
        console.log(`No more anime data available at page ${page}`);
        break;
      }

      for (const anime of data.data) {
        totalAnime++;
        const saved = await this.saveAnime(anime);
        if (saved) successfulSaves++;
      }

      console.log(`Processed anime page ${page}/${maxPages} - ${data.data.length} items`);
      
      // Check if we've reached the last page
      if (!data.pagination.has_next_page) {
        console.log('Reached last page of anime data');
        break;
      }
    }

    console.log(`✅ Anime update complete: ${successfulSaves}/${totalAnime} saved successfully`);
    return { total: totalAnime, saved: successfulSaves };
  }

  async updateMangaData(maxPages = 10) {
    console.log('📚 Starting manga data update...');
    let totalManga = 0;
    let successfulSaves = 0;

    for (let page = 1; page <= maxPages; page++) {
      const data = await this.fetchMangaData(page);
      
      if (!data || !data.data || data.data.length === 0) {
        console.log(`No more manga data available at page ${page}`);
        break;
      }

      for (const manga of data.data) {
        totalManga++;
        const saved = await this.saveManga(manga);
        if (saved) successfulSaves++;
      }

      console.log(`Processed manga page ${page}/${maxPages} - ${data.data.length} items`);
      
      // Check if we've reached the last page
      if (!data.pagination.has_next_page) {
        console.log('Reached last page of manga data');
        break;
      }
    }

    console.log(`✅ Manga update complete: ${successfulSaves}/${totalManga} saved successfully`);
    return { total: totalManga, saved: successfulSaves };
  }

  async updateSeasonalAnime() {
    console.log('🌸 Updating seasonal anime...');
    
    try {
      await delay(DELAY_BETWEEN_REQUESTS);
      const response = await axios.get(`${JIKAN_BASE_URL}/seasons/now`, {
        timeout: 10000
      });

      if (response.data && response.data.data) {
        let saved = 0;
        for (const anime of response.data.data) {
          const success = await this.saveAnime(anime);
          if (success) saved++;
        }
        console.log(`✅ Seasonal anime update complete: ${saved}/${response.data.data.length} saved`);
        return { total: response.data.data.length, saved };
      }
    } catch (error) {
      console.error('Error updating seasonal anime:', error.message);
    }

    return { total: 0, saved: 0 };
  }

  async updateAllData() {
    if (this.isUpdating) {
      console.log('⚠️  Update already in progress, skipping...');
      return;
    }

    this.isUpdating = true;
    const startTime = Date.now();

    try {
      console.log('🚀 Starting comprehensive data update...');

      // Update top anime and manga
      const animeResults = await this.updateAnimeData(5); // Limit to 5 pages (125 items)
      const mangaResults = await this.updateMangaData(5); // Limit to 5 pages (125 items)
      
      // Update current seasonal anime
      const seasonalResults = await this.updateSeasonalAnime();

      const endTime = Date.now();
      const duration = Math.round((endTime - startTime) / 1000);

      console.log('🎉 Data update completed!');
      console.log(`📊 Results:
        - Anime: ${animeResults.saved}/${animeResults.total}
        - Manga: ${mangaResults.saved}/${mangaResults.total}
        - Seasonal: ${seasonalResults.saved}/${seasonalResults.total}
        - Duration: ${duration}s`);

      return {
        anime: animeResults,
        manga: mangaResults,
        seasonal: seasonalResults,
        duration
      };
    } catch (error) {
      console.error('❌ Error during data update:', error);
      throw error;
    } finally {
      this.isUpdating = false;
    }
  }
}

const dataUpdater = new DataUpdater();

// Export functions
const updateAllData = () => dataUpdater.updateAllData();
const updateAnimeData = (maxPages) => dataUpdater.updateAnimeData(maxPages);
const updateMangaData = (maxPages) => dataUpdater.updateMangaData(maxPages);

module.exports = {
  updateAllData,
  updateAnimeData,
  updateMangaData
};

// If called directly, run update
if (require.main === module) {
  db.initialize()
    .then(() => updateAllData())
    .then(() => {
      console.log('Update script completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Update script failed:', error);
      process.exit(1);
    });
}
