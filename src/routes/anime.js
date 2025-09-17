const express = require('express');
const Joi = require('joi');
const db = require('../database/database');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Get popular anime
router.get('/popular', optionalAuth, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const anime = await db.all(
      `SELECT id, mal_id, title, title_english, type, episodes, status, 
              score, rank, popularity, synopsis, image_url, aired_from, aired_to
       FROM anime 
       WHERE popularity IS NOT NULL 
       ORDER BY popularity ASC 
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    const total = await db.get('SELECT COUNT(*) as count FROM anime WHERE popularity IS NOT NULL');

    res.json({
      anime,
      pagination: {
        page,
        limit,
        total: total.count,
        pages: Math.ceil(total.count / limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get top rated anime
router.get('/top', optionalAuth, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const anime = await db.all(
      `SELECT id, mal_id, title, title_english, type, episodes, status, 
              score, rank, popularity, synopsis, image_url, aired_from, aired_to
       FROM anime 
       WHERE score IS NOT NULL 
       ORDER BY score DESC, scored_by DESC 
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    const total = await db.get('SELECT COUNT(*) as count FROM anime WHERE score IS NOT NULL');

    res.json({
      anime,
      pagination: {
        page,
        limit,
        total: total.count,
        pages: Math.ceil(total.count / limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get seasonal anime
router.get('/season/:year/:season', optionalAuth, async (req, res, next) => {
  try {
    const { year, season } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const anime = await db.all(
      `SELECT id, mal_id, title, title_english, type, episodes, status, 
              score, rank, popularity, synopsis, image_url, aired_from, aired_to, season, year
       FROM anime 
       WHERE year = ? AND season = ? 
       ORDER BY popularity ASC 
       LIMIT ? OFFSET ?`,
      [parseInt(year), season.toLowerCase(), limit, offset]
    );

    const total = await db.get(
      'SELECT COUNT(*) as count FROM anime WHERE year = ? AND season = ?',
      [parseInt(year), season.toLowerCase()]
    );

    res.json({
      anime,
      season: `${season} ${year}`,
      pagination: {
        page,
        limit,
        total: total.count,
        pages: Math.ceil(total.count / limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

// Search anime
router.get('/search', optionalAuth, async (req, res, next) => {
  try {
    const { q, type, status, genre, page = 1, limit = 20 } = req.query;
    
    if (!q || q.trim().length < 2) {
      return res.status(400).json({ error: 'Search query must be at least 2 characters' });
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);
    let whereConditions = ['(title LIKE ? OR title_english LIKE ? OR title_japanese LIKE ?)'];
    let params = [`%${q}%`, `%${q}%`, `%${q}%`];

    if (type) {
      whereConditions.push('type = ?');
      params.push(type);
    }

    if (status) {
      whereConditions.push('status = ?');
      params.push(status);
    }

    if (genre) {
      whereConditions.push('genres LIKE ?');
      params.push(`%${genre}%`);
    }

    const whereClause = whereConditions.join(' AND ');

    const anime = await db.all(
      `SELECT id, mal_id, title, title_english, type, episodes, status, 
              score, rank, popularity, synopsis, image_url, aired_from, aired_to
       FROM anime 
       WHERE ${whereClause}
       ORDER BY popularity ASC 
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const total = await db.get(
      `SELECT COUNT(*) as count FROM anime WHERE ${whereClause}`,
      params
    );

    res.json({
      anime,
      query: q,
      filters: { type, status, genre },
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: total.count,
        pages: Math.ceil(total.count / parseInt(limit))
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get anime by ID
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const anime = await db.get(
      'SELECT * FROM anime WHERE id = ? OR mal_id = ?',
      [id, id]
    );

    if (!anime) {
      return res.status(404).json({ error: 'Anime not found' });
    }

    // Parse JSON fields
    const parsedAnime = {
      ...anime,
      genres: anime.genres ? JSON.parse(anime.genres) : [],
      themes: anime.themes ? JSON.parse(anime.themes) : [],
      demographics: anime.demographics ? JSON.parse(anime.demographics) : [],
      producers: anime.producers ? JSON.parse(anime.producers) : [],
      licensors: anime.licensors ? JSON.parse(anime.licensors) : [],
      studios: anime.studios ? JSON.parse(anime.studios) : []
    };

    res.json(parsedAnime);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
