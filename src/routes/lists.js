const express = require('express');
const Joi = require('joi');
const db = require('../database/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Add anime to user list
const addAnimeSchema = Joi.object({
  anime_id: Joi.number().integer().required(),
  status: Joi.string().valid('watching', 'completed', 'on_hold', 'dropped', 'plan_to_watch').required(),
  score: Joi.number().integer().min(1).max(10).optional(),
  episodes_watched: Joi.number().integer().min(0).default(0),
  start_date: Joi.string().isoDate().optional(),
  finish_date: Joi.string().isoDate().optional(),
  notes: Joi.string().max(1000).optional(),
  is_favorite: Joi.boolean().default(false)
});

router.post('/anime', authenticateToken, async (req, res, next) => {
  try {
    const { error, value } = addAnimeSchema.validate(req.body);
    if (error) {
      error.isJoi = true;
      return next(error);
    }

    const { anime_id, status, score, episodes_watched, start_date, finish_date, notes, is_favorite } = value;

    // Check if anime exists
    const anime = await db.get('SELECT id FROM anime WHERE id = ?', [anime_id]);
    if (!anime) {
      return res.status(404).json({ error: 'Anime not found' });
    }

    // Insert or update
    const result = await db.run(`
      INSERT INTO user_anime_lists (user_id, anime_id, status, score, episodes_watched, start_date, finish_date, notes, is_favorite)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(user_id, anime_id) DO UPDATE SET
        status = excluded.status,
        score = excluded.score,
        episodes_watched = excluded.episodes_watched,
        start_date = excluded.start_date,
        finish_date = excluded.finish_date,
        notes = excluded.notes,
        is_favorite = excluded.is_favorite,
        updated_at = CURRENT_TIMESTAMP
    `, [req.user.id, anime_id, status, score, episodes_watched, start_date, finish_date, notes, is_favorite]);

    res.json({ message: 'Anime added to list successfully', id: result.id });
  } catch (error) {
    next(error);
  }
});

// Add manga to user list
const addMangaSchema = Joi.object({
  manga_id: Joi.number().integer().required(),
  status: Joi.string().valid('reading', 'completed', 'on_hold', 'dropped', 'plan_to_read').required(),
  score: Joi.number().integer().min(1).max(10).optional(),
  chapters_read: Joi.number().integer().min(0).default(0),
  volumes_read: Joi.number().integer().min(0).default(0),
  start_date: Joi.string().isoDate().optional(),
  finish_date: Joi.string().isoDate().optional(),
  notes: Joi.string().max(1000).optional(),
  is_favorite: Joi.boolean().default(false)
});

router.post('/manga', authenticateToken, async (req, res, next) => {
  try {
    const { error, value } = addMangaSchema.validate(req.body);
    if (error) {
      error.isJoi = true;
      return next(error);
    }

    const { manga_id, status, score, chapters_read, volumes_read, start_date, finish_date, notes, is_favorite } = value;

    // Check if manga exists
    const manga = await db.get('SELECT id FROM manga WHERE id = ?', [manga_id]);
    if (!manga) {
      return res.status(404).json({ error: 'Manga not found' });
    }

    // Insert or update
    const result = await db.run(`
      INSERT INTO user_manga_lists (user_id, manga_id, status, score, chapters_read, volumes_read, start_date, finish_date, notes, is_favorite)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(user_id, manga_id) DO UPDATE SET
        status = excluded.status,
        score = excluded.score,
        chapters_read = excluded.chapters_read,
        volumes_read = excluded.volumes_read,
        start_date = excluded.start_date,
        finish_date = excluded.finish_date,
        notes = excluded.notes,
        is_favorite = excluded.is_favorite,
        updated_at = CURRENT_TIMESTAMP
    `, [req.user.id, manga_id, status, score, chapters_read, volumes_read, start_date, finish_date, notes, is_favorite]);

    res.json({ message: 'Manga added to list successfully', id: result.id });
  } catch (error) {
    next(error);
  }
});

// Get user's anime list
router.get('/anime', authenticateToken, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let whereClause = 'ual.user_id = ?';
    let params = [req.user.id];

    if (status) {
      whereClause += ' AND ual.status = ?';
      params.push(status);
    }

    const animeList = await db.all(`
      SELECT ual.*, a.title, a.title_english, a.type, a.episodes, a.score as anime_score, 
             a.image_url, a.status as anime_status
      FROM user_anime_lists ual
      JOIN anime a ON ual.anime_id = a.id
      WHERE ${whereClause}
      ORDER BY ual.updated_at DESC
      LIMIT ? OFFSET ?
    `, [...params, parseInt(limit), offset]);

    const total = await db.get(`
      SELECT COUNT(*) as count FROM user_anime_lists ual WHERE ${whereClause}
    `, params);

    res.json({
      anime_list: animeList,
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

// Get user's manga list
router.get('/manga', authenticateToken, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let whereClause = 'uml.user_id = ?';
    let params = [req.user.id];

    if (status) {
      whereClause += ' AND uml.status = ?';
      params.push(status);
    }

    const mangaList = await db.all(`
      SELECT uml.*, m.title, m.title_english, m.type, m.chapters, m.volumes, 
             m.score as manga_score, m.image_url, m.status as manga_status
      FROM user_manga_lists uml
      JOIN manga m ON uml.manga_id = m.id
      WHERE ${whereClause}
      ORDER BY uml.updated_at DESC
      LIMIT ? OFFSET ?
    `, [...params, parseInt(limit), offset]);

    const total = await db.get(`
      SELECT COUNT(*) as count FROM user_manga_lists uml WHERE ${whereClause}
    `, params);

    res.json({
      manga_list: mangaList,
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

// Get user's statistics
router.get('/stats', authenticateToken, async (req, res, next) => {
  try {
    const animeStats = await db.all(`
      SELECT status, COUNT(*) as count, AVG(score) as avg_score
      FROM user_anime_lists 
      WHERE user_id = ? 
      GROUP BY status
    `, [req.user.id]);

    const mangaStats = await db.all(`
      SELECT status, COUNT(*) as count, AVG(score) as avg_score
      FROM user_manga_lists 
      WHERE user_id = ? 
      GROUP BY status
    `, [req.user.id]);

    const totalEpisodesWatched = await db.get(`
      SELECT SUM(episodes_watched) as total
      FROM user_anime_lists 
      WHERE user_id = ?
    `, [req.user.id]);

    const totalChaptersRead = await db.get(`
      SELECT SUM(chapters_read) as total
      FROM user_manga_lists 
      WHERE user_id = ?
    `, [req.user.id]);

    res.json({
      anime: {
        by_status: animeStats,
        total_episodes_watched: totalEpisodesWatched.total || 0
      },
      manga: {
        by_status: mangaStats,
        total_chapters_read: totalChaptersRead.total || 0
      }
    });
  } catch (error) {
    next(error);
  }
});

// Remove from list
router.delete('/anime/:animeId', authenticateToken, async (req, res, next) => {
  try {
    const { animeId } = req.params;
    
    const result = await db.run(
      'DELETE FROM user_anime_lists WHERE user_id = ? AND anime_id = ?',
      [req.user.id, animeId]
    );

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Anime not found in your list' });
    }

    res.json({ message: 'Anime removed from list successfully' });
  } catch (error) {
    next(error);
  }
});

router.delete('/manga/:mangaId', authenticateToken, async (req, res, next) => {
  try {
    const { mangaId } = req.params;
    
    const result = await db.run(
      'DELETE FROM user_manga_lists WHERE user_id = ? AND manga_id = ?',
      [req.user.id, mangaId]
    );

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Manga not found in your list' });
    }

    res.json({ message: 'Manga removed from list successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
