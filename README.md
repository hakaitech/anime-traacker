# Anime & Manga Tracker API

A comprehensive REST API for tracking anime and manga with automated data updates from MyAnimeList.

## Features

- 🎬 **Anime Tracking**: Browse popular, top-rated, and seasonal anime
- 📚 **Manga Tracking**: Discover popular and top-rated manga
- 👤 **User Management**: Create accounts and manage personal lists
- 📊 **Statistics**: Track viewing/reading progress and statistics
- 🔄 **Automated Updates**: Regular data updates from external APIs
- 🔒 **Authentication**: JWT-based user authentication
- 🚀 **Rate Limiting**: Built-in rate limiting for API protection
- 🔍 **Search**: Advanced search functionality for anime and manga

## Quick Start

### Prerequisites

- Node.js 16+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd anime-tracker
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Initialize the database:
```bash
npm run migrate
```

5. Seed initial data (optional):
```bash
npm run seed
```

6. Start the server:
```bash
# Development
npm run dev

# Production
npm start
```

The API will be available at `http://localhost:3000`

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user

### Anime

- `GET /api/anime/popular` - Get popular anime
- `GET /api/anime/top` - Get top-rated anime
- `GET /api/anime/season/:year/:season` - Get seasonal anime
- `GET /api/anime/search?q=query` - Search anime
- `GET /api/anime/:id` - Get anime details

### Manga

- `GET /api/manga/popular` - Get popular manga
- `GET /api/manga/top` - Get top-rated manga
- `GET /api/manga/search?q=query` - Search manga
- `GET /api/manga/:id` - Get manga details

### User Lists (Requires Authentication)

- `POST /api/lists/anime` - Add anime to user list
- `POST /api/lists/manga` - Add manga to user list
- `GET /api/lists/anime` - Get user's anime list
- `GET /api/lists/manga` - Get user's manga list
- `GET /api/lists/stats` - Get user statistics
- `DELETE /api/lists/anime/:id` - Remove anime from list
- `DELETE /api/lists/manga/:id` - Remove manga from list

### User Profile (Requires Authentication)

- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile

## Usage Examples

### Register a user
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "otaku123",
    "email": "user@example.com",
    "password": "securepassword"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "otaku123",
    "password": "securepassword"
  }'
```

### Get popular anime
```bash
curl http://localhost:3000/api/anime/popular?page=1&limit=10
```

### Add anime to watchlist
```bash
curl -X POST http://localhost:3000/api/lists/anime \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "anime_id": 1,
    "status": "watching",
    "score": 9,
    "episodes_watched": 5
  }'
```

### Search anime
```bash
curl "http://localhost:3000/api/anime/search?q=attack%20on%20titan&type=TV"
```

## Data Updates

The application automatically updates anime and manga data every 6 hours. You can also manually trigger updates:

```bash
# Run full data update
npm run update-data

# Or trigger specific updates through the API (if implemented)
```

## Database Schema

The application uses SQLite with the following main tables:

- `users` - User accounts
- `anime` - Anime information
- `manga` - Manga information  
- `user_anime_lists` - User anime tracking
- `user_manga_lists` - User manga tracking

## Configuration

Environment variables in `.env`:

- `NODE_ENV` - Environment (development/production)
- `PORT` - Server port (default: 3000)
- `JWT_SECRET` - JWT signing secret
- `DB_PATH` - Database file path
- `UPDATE_SCHEDULE` - Cron schedule for data updates
- `RATE_LIMIT_*` - Rate limiting configuration

## Development

### Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with hot reload
- `npm test` - Run tests
- `npm run migrate` - Initialize database
- `npm run update-data` - Manual data update

### Project Structure

```
src/
├── database/           # Database setup and migrations
├── middleware/         # Express middleware
├── routes/            # API route handlers
├── scripts/           # Utility scripts
└── server.js          # Main application file
```

## Rate Limiting

The API includes rate limiting:
- 100 requests per 15 minutes per IP
- Configurable via environment variables
- Returns appropriate headers and error messages

## Error Handling

- Comprehensive error handling with appropriate HTTP status codes
- Joi validation for request data
- Detailed error messages in development
- Sanitized errors in production

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details
