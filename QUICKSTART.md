# Quick Start Guide

Get your Construction CMS Backend up and running in minutes!

## Prerequisites Checklist

- [ ] Node.js (v14+) installed
- [ ] PostgreSQL (v12+) installed and running
- [ ] npm or yarn installed

## Step-by-Step Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Create Database

```bash
# Login to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE construction_cms;

# Exit psql
\q
```

### 3. Configure Environment

Create a `.env` file in the root directory:

```bash
cp .env.example .env  # If .env.example exists, or create manually
```

Edit `.env` with your settings:

```env
PORT=3000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=construction_cms
DB_USER=postgres
DB_PASSWORD=your_postgres_password
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRE=7d
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760
```

### 4. Run Database Migration

```bash
npm run migrate
```

This creates all tables, indexes, and triggers.

### 5. Seed Initial Data (Optional)

```bash
node scripts/seed.js
```

This creates a default admin user:
- Email: `admin@construction.com`
- Password: `admin123` (or value from `DEFAULT_ADMIN_PASSWORD`)

**⚠️ Change the default password immediately in production!**

### 6. Start the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

Server should be running on `http://localhost:3000`

### 7. Test the API

**Health Check:**
```bash
curl http://localhost:3000/health
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@construction.com",
    "password": "admin123"
  }'
```

**Get Menus (Public):**
```bash
curl http://localhost:3000/api/menus
```

## Common Issues

### Database Connection Error

**Error:** `Connection refused` or `password authentication failed`

**Solution:**
1. Verify PostgreSQL is running: `pg_isready` or `sudo service postgresql status`
2. Check database credentials in `.env`
3. Verify database exists: `psql -U postgres -l`

### Port Already in Use

**Error:** `EADDRINUSE: address already in use :::3000`

**Solution:**
1. Change PORT in `.env` file
2. Or kill the process using port 3000:
   ```bash
   # macOS/Linux
   lsof -ti:3000 | xargs kill -9
   ```

### Migration Fails

**Error:** `relation already exists`

**Solution:**
1. Drop and recreate database:
   ```sql
   DROP DATABASE construction_cms;
   CREATE DATABASE construction_cms;
   ```
2. Run migration again: `npm run migrate`

### File Upload Directory Error

**Error:** `ENOENT: no such file or directory`

**Solution:**
The uploads directory is created automatically, but if it fails:
```bash
mkdir -p uploads/images uploads/videos uploads/pdfs
```

## Next Steps

1. **Explore the API**: See `API_EXAMPLES.md` for detailed request/response examples
2. **Read the Documentation**: Check `README.md` for complete API documentation
3. **Understand Architecture**: Review `ARCHITECTURE.md` for system design

## Testing with Postman/Insomnia

Import these sample requests:

### Authentication

1. **Login**
   - Method: POST
   - URL: `http://localhost:3000/api/auth/login`
   - Body (JSON):
     ```json
     {
       "email": "admin@construction.com",
       "password": "admin123"
     }
     ```
   - Save the `token` from response

2. **Validate Token**
   - Method: GET
   - URL: `http://localhost:3000/api/auth/validate`
   - Header: `Authorization: Bearer <your_token>`

### Creating Content

1. **Upload Media**
   - Method: POST
   - URL: `http://localhost:3000/api/media/upload`
   - Header: `Authorization: Bearer <your_token>`
   - Body: form-data
     - `file`: [Select file]
     - `alt_text`: "Description"

2. **Create Menu**
   - Method: POST
   - URL: `http://localhost:3000/api/menus`
   - Header: `Authorization: Bearer <your_token>`
   - Body (JSON):
     ```json
     {
       "title": "Home",
       "slug": "home",
       "menu_type": "main",
       "link_url": "/",
       "is_active": true
     }
     ```

3. **Create Page**
   - Method: POST
   - URL: `http://localhost:3000/api/pages`
   - Header: `Authorization: Bearer <your_token>`
   - Body (JSON):
     ```json
     {
       "title": "About Us",
       "slug": "about-us",
       "content": "<h1>About Us</h1><p>Content here...</p>",
       "is_published": true
     }
     ```

## Production Checklist

Before deploying to production:

- [ ] Change `JWT_SECRET` to a strong random string
- [ ] Set `NODE_ENV=production`
- [ ] Change default admin password
- [ ] Configure proper CORS origins
- [ ] Set up HTTPS/SSL
- [ ] Configure database backups
- [ ] Set up logging and monitoring
- [ ] Configure reverse proxy (nginx)
- [ ] Set up process manager (PM2)
- [ ] Review and adjust rate limits
- [ ] Set up file storage backup strategy
- [ ] Test all endpoints thoroughly

## Support

For detailed API documentation, see `README.md` and `API_EXAMPLES.md`.

