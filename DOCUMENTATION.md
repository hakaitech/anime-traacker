# Anime & Manga Tracker API - Complete Documentation

## Overview

This is a comprehensive REST API for tracking anime and manga built with Node.js, Express, and SQLite. It features automated data updates from MyAnimeList via the Jikan API, user authentication, personal lists, and a beautiful web interface.

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- npm or yarn

### Installation & Setup

```bash
# 1. Install dependencies
npm install

# 2. Set up environment (optional - defaults work fine)
cp .env.example .env

# 3. Seed initial data
npm run seed

# 4. Start the server
npm start
# or for development
npm run dev
```

The API will be available at: `http://localhost:3000`
Web interface at: `http://localhost:3000`

## 📡 API Endpoints

### Base URL: `http://localhost:3000/api`

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "otaku123",
  "email": "user@example.com", 
  "password": "securepassword"
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "otaku123",
  "password": "securepassword"
}
```

### Anime Endpoints

#### Get Popular Anime
```http
GET /api/anime/popular?page=1&limit=20
```

#### Get Top Rated Anime
```http
GET /api/anime/top?page=1&limit=20
```

#### Get Seasonal Anime
```http
GET /api/anime/season/2023/fall?page=1&limit=20
```

#### Search Anime
```http
GET /api/anime/search?q=attack%20titan&type=TV&status=Finished%20Airing&page=1&limit=20
```

#### Get Anime Details
```http
GET /api/anime/1
```

### Manga Endpoints

#### Get Popular Manga
```http
GET /api/manga/popular?page=1&limit=20
```

#### Get Top Rated Manga
```http
GET /api/manga/top?page=1&limit=20
```

#### Search Manga
```http
GET /api/manga/search?q=one%20piece&type=Manga&status=Publishing&page=1&limit=20
```

#### Get Manga Details
```http
GET /api/manga/2
```

### User List Endpoints (Requires Authentication)

#### Add Anime to List
```http
POST /api/lists/anime
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "anime_id": 1,
  "status": "watching",
  "score": 8,
  "episodes_watched": 10,
  "start_date": "2023-01-15",
  "notes": "Great anime!",
  "is_favorite": true
}
```

**Status Options:** `watching`, `completed`, `on_hold`, `dropped`, `plan_to_watch`

#### Add Manga to List
```http
POST /api/lists/manga
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "manga_id": 2,
  "status": "reading",
  "score": 9,
  "chapters_read": 50,
  "volumes_read": 5,
  "start_date": "2023-01-01",
  "notes": "Amazing story!",
  "is_favorite": true
}
```

**Status Options:** `reading`, `completed`, `on_hold`, `dropped`, `plan_to_read`

#### Get User's Anime List
```http
GET /api/lists/anime?status=watching&page=1&limit=20
Authorization: Bearer YOUR_JWT_TOKEN
```

#### Get User's Manga List
```http
GET /api/lists/manga?status=reading&page=1&limit=20
Authorization: Bearer YOUR_JWT_TOKEN
```

#### Get User Statistics
```http
GET /api/lists/stats
Authorization: Bearer YOUR_JWT_TOKEN
```

#### Remove from List
```http
DELETE /api/lists/anime/1
Authorization: Bearer YOUR_JWT_TOKEN

DELETE /api/lists/manga/2
Authorization: Bearer YOUR_JWT_TOKEN
```

### User Profile Endpoints (Requires Authentication)

#### Get Profile
```http
GET /api/users/profile
Authorization: Bearer YOUR_JWT_TOKEN
```

#### Update Profile
```http
PUT /api/users/profile
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "avatar_url": "https://example.com/avatar.jpg"
}
```

## 🔧 Data Management

### Automated Updates

The system automatically updates anime and manga data every 6 hours using the Jikan API. You can also trigger manual updates:

```bash
# Full data update (anime + manga + seasonal)
npm run update-data

# Or run the server which includes scheduled updates
npm start
```

### Manual Data Seeding

```bash
# Add sample data to get started
npm run seed
```

## 🌐 Web Interface

A beautiful, responsive web interface is available at `http://localhost:3000` that allows you to:

- Browse popular and top-rated anime/manga
- Search for specific titles
- View detailed information
- Beautiful card-based layout
- Responsive design for mobile and desktop

## 📊 Response Examples

### Anime List Response
```json
{
  "anime": [
    {
      "id": 1,
      "mal_id": 5,
      "title": "Fullmetal Alchemist: Brotherhood",
      "title_english": "Fullmetal Alchemist: Brotherhood",
      "type": "TV",
      "episodes": 64,
      "status": "Finished Airing",
      "score": 9.1,
      "rank": 1,
      "popularity": 3,
      "synopsis": "After a horrific alchemy experiment...",
      "image_url": "https://cdn.myanimelist.net/images/anime/1223/96541.jpg",
      "year": 2009,
      "season": "spring"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 250,
    "pages": 13
  }
}
```

### User Statistics Response
```json
{
  "anime": {
    "by_status": [
      { "status": "watching", "count": 5, "avg_score": 7.8 },
      { "status": "completed", "count": 25, "avg_score": 8.2 }
    ],
    "total_episodes_watched": 650
  },
  "manga": {
    "by_status": [
      { "status": "reading", "count": 3, "avg_score": 8.5 },
      { "status": "completed", "count": 12, "avg_score": 8.9 }
    ],
    "total_chapters_read": 1200
  }
}
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file with these options:

```env
# Server Configuration
NODE_ENV=development
PORT=3000

# Security
JWT_SECRET=your_super_secure_jwt_secret_here

# Database
DB_PATH=./data/tracker.db

# External APIs
JIKAN_API_BASE=https://api.jikan.moe/v4

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Automated Updates (cron format)
UPDATE_SCHEDULE=0 */6 * * *
```

## 🧪 Testing

### Run the Demo
```bash
# Make sure server is running in another terminal
npm start

# Then run the demo
npm run demo
```

### Test API Endpoints
```bash
# Make sure server is running, then:
npm run test-api
```

### Manual Testing Examples

```bash
# Health check
curl http://localhost:3000/health

# Get popular anime
curl "http://localhost:3000/api/anime/popular?limit=5"

# Search anime
curl "http://localhost:3000/api/anime/search?q=naruto&limit=3"

# Register user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"password123"}'

# Login user
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"password123"}'
```

## 📚 Database Schema

### Users Table
- `id` - Primary key
- `username` - Unique username
- `email` - Unique email
- `password_hash` - Hashed password
- `avatar_url` - Profile avatar URL
- `created_at`, `updated_at` - Timestamps

### Anime/Manga Tables
- `id` - Primary key
- `mal_id` - MyAnimeList ID
- `title`, `title_english`, `title_japanese` - Titles
- `type` - Media type (TV, Movie, etc.)
- `episodes`/`chapters` - Episode/chapter count
- `status` - Airing/publication status
- `score`, `rank`, `popularity` - Statistics
- `synopsis`, `background` - Descriptions
- Plus many more metadata fields

### User Lists Tables
- `user_id`, `anime_id`/`manga_id` - Foreign keys
- `status` - Watching/reading status
- `score` - User's rating (1-10)
- `episodes_watched`/`chapters_read` - Progress
- `start_date`, `finish_date` - Dates
- `notes` - User notes
- `is_favorite` - Favorite flag

## 🚀 Performance Features

- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Database Indexing**: Optimized queries with proper indexes
- **Efficient Updates**: Respects API rate limits during data updates
- **Error Handling**: Comprehensive error handling and validation
- **Caching**: Built-in SQLite caching for frequently accessed data

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with 12 salt rounds
- **Input Validation**: Joi schema validation
- **Rate Limiting**: Protection against abuse
- **CORS**: Configurable cross-origin requests
- **Helmet**: Security headers

## 🛠️ Customization

### Adding New Endpoints

1. Create route file in `src/routes/`
2. Add route handler with validation
3. Register route in `src/server.js`
4. Update documentation

### Extending Data Sources

1. Add new data fetcher in `src/scripts/updateData.js`
2. Create database schema updates
3. Add API endpoints for new data
4. Update automated update schedule

### Frontend Customization

The web interface (`public/index.html`) can be customized:
- Modify styles in the `<style>` section
- Add new features in the JavaScript section
- Create additional pages as needed

## 📝 Development Notes

### Project Structure
```
src/
├── database/          # Database setup and connection
├── middleware/        # Express middleware (auth, rate limiting, errors)
├── routes/           # API route handlers
├── scripts/          # Utility scripts (data updates)
└── server.js         # Main application entry point

public/               # Static web interface
data/                 # SQLite database files
```

### Adding Features

1. **New API Endpoint**: Add to appropriate route file
2. **Database Changes**: Update schema in `database.js`
3. **Validation**: Add Joi schemas for new data
4. **Testing**: Add tests and update demo script

## 🎯 Production Deployment

### Recommendations

1. **Environment**: Set `NODE_ENV=production`
2. **Security**: Use strong `JWT_SECRET`
3. **Database**: Consider PostgreSQL for production
4. **Monitoring**: Add logging and monitoring
5. **SSL**: Use HTTPS in production
6. **Process Management**: Use PM2 or similar

### Docker Deployment

```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details.

---

🎬 **Happy anime and manga tracking!** 📚
