const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

class Database {
  constructor() {
    this.db = null;
    this.dbPath = process.env.DB_PATH || './data/tracker.db';
  }

  async initialize() {
    // Ensure data directory exists
    const dataDir = path.dirname(this.dbPath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(this.dbPath, (err) => {
        if (err) {
          reject(err);
        } else {
          console.log('📁 Connected to SQLite database');
          this.createTables().then(resolve).catch(reject);
        }
      });
    });
  }

  async createTables() {
    const tables = [
      // Users table
      `CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        avatar_url TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,

      // Anime table
      `CREATE TABLE IF NOT EXISTS anime (
        id INTEGER PRIMARY KEY,
        mal_id INTEGER UNIQUE,
        title TEXT NOT NULL,
        title_english TEXT,
        title_japanese TEXT,
        type TEXT,
        source TEXT,
        episodes INTEGER,
        status TEXT,
        aired_from TEXT,
        aired_to TEXT,
        duration TEXT,
        rating TEXT,
        score REAL,
        scored_by INTEGER,
        rank INTEGER,
        popularity INTEGER,
        synopsis TEXT,
        background TEXT,
        season TEXT,
        year INTEGER,
        broadcast_day TEXT,
        broadcast_time TEXT,
        producers TEXT,
        licensors TEXT,
        studios TEXT,
        genres TEXT,
        themes TEXT,
        demographics TEXT,
        image_url TEXT,
        trailer_url TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,

      // Manga table
      `CREATE TABLE IF NOT EXISTS manga (
        id INTEGER PRIMARY KEY,
        mal_id INTEGER UNIQUE,
        title TEXT NOT NULL,
        title_english TEXT,
        title_japanese TEXT,
        type TEXT,
        chapters INTEGER,
        volumes INTEGER,
        status TEXT,
        published_from TEXT,
        published_to TEXT,
        score REAL,
        scored_by INTEGER,
        rank INTEGER,
        popularity INTEGER,
        synopsis TEXT,
        background TEXT,
        authors TEXT,
        serializations TEXT,
        genres TEXT,
        themes TEXT,
        demographics TEXT,
        image_url TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,

      // User anime lists
      `CREATE TABLE IF NOT EXISTS user_anime_lists (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        anime_id INTEGER NOT NULL,
        status TEXT NOT NULL CHECK(status IN ('watching', 'completed', 'on_hold', 'dropped', 'plan_to_watch')),
        score INTEGER CHECK(score >= 1 AND score <= 10),
        episodes_watched INTEGER DEFAULT 0,
        start_date TEXT,
        finish_date TEXT,
        notes TEXT,
        is_favorite BOOLEAN DEFAULT FALSE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
        FOREIGN KEY (anime_id) REFERENCES anime (id) ON DELETE CASCADE,
        UNIQUE(user_id, anime_id)
      )`,

      // User manga lists
      `CREATE TABLE IF NOT EXISTS user_manga_lists (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        manga_id INTEGER NOT NULL,
        status TEXT NOT NULL CHECK(status IN ('reading', 'completed', 'on_hold', 'dropped', 'plan_to_read')),
        score INTEGER CHECK(score >= 1 AND score <= 10),
        chapters_read INTEGER DEFAULT 0,
        volumes_read INTEGER DEFAULT 0,
        start_date TEXT,
        finish_date TEXT,
        notes TEXT,
        is_favorite BOOLEAN DEFAULT FALSE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
        FOREIGN KEY (manga_id) REFERENCES manga (id) ON DELETE CASCADE,
        UNIQUE(user_id, manga_id)
      )`,

      // Indexes for better performance
      `CREATE INDEX IF NOT EXISTS idx_anime_mal_id ON anime(mal_id)`,
      `CREATE INDEX IF NOT EXISTS idx_manga_mal_id ON manga(mal_id)`,
      `CREATE INDEX IF NOT EXISTS idx_user_anime_lists_user_id ON user_anime_lists(user_id)`,
      `CREATE INDEX IF NOT EXISTS idx_user_manga_lists_user_id ON user_manga_lists(user_id)`,
      `CREATE INDEX IF NOT EXISTS idx_anime_score ON anime(score)`,
      `CREATE INDEX IF NOT EXISTS idx_manga_score ON manga(score)`,
      `CREATE INDEX IF NOT EXISTS idx_anime_popularity ON anime(popularity)`,
      `CREATE INDEX IF NOT EXISTS idx_manga_popularity ON manga(popularity)`
    ];

    for (const sql of tables) {
      await this.run(sql);
    }

    console.log('✅ Database tables created/verified');
  }

  run(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id: this.lastID, changes: this.changes });
        }
      });
    });
  }

  get(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  all(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  close() {
    if (this.db) {
      this.db.close((err) => {
        if (err) {
          console.error('Error closing database:', err);
        } else {
          console.log('📁 Database connection closed');
        }
      });
    }
  }
}

module.exports = new Database();
