const express = require('express');
const Joi = require('joi');
const db = require('../database/database');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Get popular manga
router.get('/popular', optionalAuth, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const manga = await db.all(
      `SELECT id, mal_id, title, title_english, type, chapters, volumes, status, 
              score, rank, popularity, synopsis, image_url, published_from, published_to
       FROM manga 
       WHERE popularity IS NOT NULL 
       ORDER BY popularity ASC 
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    const total = await db.get('SELECT COUNT(*) as count FROM manga WHERE popularity IS NOT NULL');

    res.json({
      manga,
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

// Get top rated manga
router.get('/top', optionalAuth, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const manga = await db.all(
      `SELECT id, mal_id, title, title_english, type, chapters, volumes, status, 
              score, rank, popularity, synopsis, image_url, published_from, published_to
       FROM manga 
       WHERE score IS NOT NULL 
       ORDER BY score DESC, scored_by DESC 
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    const total = await db.get('SELECT COUNT(*) as count FROM manga WHERE score IS NOT NULL');

    res.json({
      manga,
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

// Search manga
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

    const manga = await db.all(
      `SELECT id, mal_id, title, title_english, type, chapters, volumes, status, 
              score, rank, popularity, synopsis, image_url, published_from, published_to
       FROM manga 
       WHERE ${whereClause}
       ORDER BY popularity ASC 
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const total = await db.get(
      `SELECT COUNT(*) as count FROM manga WHERE ${whereClause}`,
      params
    );

    res.json({
      manga,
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

// Get manga by ID
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const manga = await db.get(
      'SELECT * FROM manga WHERE id = ? OR mal_id = ?',
      [id, id]
    );

    if (!manga) {
      return res.status(404).json({ error: 'Manga not found' });
    }

    // Parse JSON fields
    const parsedManga = {
      ...manga,
      genres: manga.genres ? JSON.parse(manga.genres) : [],
      themes: manga.themes ? JSON.parse(manga.themes) : [],
      demographics: manga.demographics ? JSON.parse(manga.demographics) : [],
      authors: manga.authors ? JSON.parse(manga.authors) : [],
      serializations: manga.serializations ? JSON.parse(manga.serializations) : []
    };

    res.json(parsedManga);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
