# Construction CMS Backend API

A scalable REST API backend for a construction company CMS built with Node.js, Express.js, and PostgreSQL.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup & Installation](#setup--installation)
- [Database Setup](#database-setup)
- [Configuration](#configuration)
- [API Documentation](#api-documentation)
- [Authentication](#authentication)
- [Security](#security)
- [Error Handling](#error-handling)

## Features

- ✅ JWT-based authentication and authorization
- ✅ CRUD operations for Menus, Pages, Portfolio Projects, and Homepage Sections
- ✅ Media file upload and management (images, videos, PDFs)
- ✅ Hierarchical menu structure
- ✅ SEO-friendly page slugs
- ✅ File upload with type validation and size limits
- ✅ Comprehensive error handling
- ✅ Input validation and sanitization
- ✅ Security best practices (Helmet, CORS, Rate Limiting)
- ✅ Production-ready code structure

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **File Upload**: Multer
- **Validation**: express-validator
- **Security**: Helmet, CORS, express-rate-limit

## Project Structure

```
Backend/
├── config/
│   └── config.js                 # Application configuration
├── controllers/
│   ├── authController.js         # Authentication logic
│   ├── menuController.js         # Menu CRUD operations
│   ├── pageController.js         # Page CRUD operations
│   ├── mediaController.js        # Media upload & management
│   ├── portfolioController.js    # Portfolio project operations
│   └── homepageController.js     # Homepage section management
├── database/
│   ├── schema.sql                # PostgreSQL schema
│   └── connection.js             # Database connection pool
├── middleware/
│   ├── auth.js                   # JWT authentication middleware
│   ├── errorHandler.js           # Global error handler
│   └── upload.js                 # Multer file upload configuration
├── routes/
│   ├── authRoutes.js             # Authentication routes
│   ├── menuRoutes.js             # Menu routes
│   ├── pageRoutes.js             # Page routes
│   ├── mediaRoutes.js            # Media routes
│   ├── portfolioRoutes.js        # Portfolio routes
│   └── homepageRoutes.js         # Homepage routes
├── scripts/
│   ├── migrate.js                # Database migration script
│   └── seed.js                   # Database seeding script
├── utils/
│   └── validation.js             # Validation rules and handlers
├── uploads/                      # Uploaded files directory
│   ├── images/
│   ├── videos/
│   └── pdfs/
├── server.js                     # Express server setup
├── package.json
└── README.md
```

## Setup & Installation

### Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Installation Steps

1. **Clone the repository and navigate to the backend directory**

```bash
cd Backend
```

2. **Install dependencies**

```bash
npm install
```

3. **Create environment file**

```bash
cp .env.example .env
```

4. **Configure environment variables** (see [Configuration](#configuration))

5. **Set up the database** (see [Database Setup](#database-setup))

6. **Run migrations**

```bash
npm run migrate
```

7. **Seed initial data** (optional)

```bash
node scripts/seed.js
```

8. **Start the server**

```bash
# Development mode (with nodemon)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000` (or the port specified in your `.env` file).

## Database Setup

### Create PostgreSQL Database

```sql
CREATE DATABASE construction_cms;
```

### Run Schema Migration

```bash
npm run migrate
```

This will create all necessary tables, indexes, and triggers.

### Seed Default Admin User

```bash
node scripts/seed.js
```

Default credentials (change immediately in production):
- Email: `admin@construction.com`
- Password: `admin123` (or value from `DEFAULT_ADMIN_PASSWORD` env var)

## Configuration

Create a `.env` file in the root directory with the following variables:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# PostgreSQL Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=construction_cms
DB_USER=postgres
DB_PASSWORD=your_password

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d

# File Upload Configuration
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760
ALLOWED_IMAGE_TYPES=image/jpeg,image/png,image/gif,image/webp
ALLOWED_VIDEO_TYPES=video/mp4,video/webm
ALLOWED_PDF_TYPES=application/pdf

# Optional: Default admin password for seeding
DEFAULT_ADMIN_PASSWORD=admin123
```

## API Documentation

### Base URL

All API endpoints are prefixed with `/api`

### Response Format

All responses follow this structure:

**Success Response:**
```json
{
  "success": true,
  "message": "Optional message",
  "data": { ... }
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Error message",
  "errors": [ ... ] // Optional, for validation errors
}
```

---

## Authentication

### POST /api/auth/login

Login and receive JWT token.

**Request:**
```json
{
  "email": "admin@construction.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "uuid",
      "email": "admin@construction.com",
      "full_name": "Administrator",
      "role": "admin"
    }
  }
}
```

### GET /api/auth/validate

Validate JWT token and get current user info.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "admin@construction.com",
      "full_name": "Administrator",
      "role": "admin"
    }
  }
}
```

---

## Menus API

### GET /api/menus

Get all menus (returns hierarchical structure).

**Query Parameters:**
- `menu_type` (optional): Filter by type (main, footer, sidebar)
- `include_inactive` (optional): Include inactive menus (default: false)

**Example Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "title": "Home",
      "slug": "home",
      "menu_type": "main",
      "order_index": 0,
      "parent_id": null,
      "link_url": "/",
      "is_external": false,
      "is_active": true,
      "children": [...]
    }
  ]
}
```

### GET /api/menus/:id

Get menu by ID.

### POST /api/menus

Create a new menu (Admin only).

**Headers:**
```
Authorization: Bearer <token>
```

**Request:**
```json
{
  "title": "About Us",
  "slug": "about-us",
  "menu_type": "main",
  "order_index": 1,
  "parent_id": null,
  "link_url": "/about",
  "is_external": false,
  "is_active": true
}
```

### PUT /api/menus/:id

Update menu (Admin only).

### DELETE /api/menus/:id

Delete menu (Admin only).

---

## Pages API

### GET /api/pages

Get all pages.

**Query Parameters:**
- `published_only` (optional): Return only published pages
- `limit` (optional): Limit results
- `offset` (optional): Pagination offset

### GET /api/pages/:id

Get page by ID.

### GET /api/pages/slug/:slug

Get published page by slug (public endpoint).

**Example Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "About Us",
    "slug": "about-us",
    "content": "Page content...",
    "excerpt": "Short description",
    "meta_title": "About Us | Construction Company",
    "meta_description": "Learn about our company",
    "featured_image_path": "/uploads/images/...",
    "is_published": true,
    "published_at": "2024-01-01T00:00:00.000Z",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

### POST /api/pages

Create a new page (Admin only).

**Request:**
```json
{
  "title": "About Us",
  "slug": "about-us",
  "content": "Full page content in HTML or Markdown",
  "excerpt": "Short description",
  "meta_title": "About Us | Construction Company",
  "meta_description": "Learn about our company",
  "featured_image_id": "uuid",
  "is_published": false
}
```

### PUT /api/pages/:id

Update page (Admin only).

### DELETE /api/pages/:id

Delete page (Admin only).

---

## Media API

### GET /api/media

Get all media files.

**Query Parameters:**
- `file_type` (optional): Filter by type (image, video, pdf)
- `limit` (optional): Limit results
- `offset` (optional): Pagination offset

### GET /api/media/:id

Get media metadata by ID.

### GET /api/media/file/:id

Serve media file (returns the actual file).

### POST /api/media/upload

Upload a media file (Admin only).

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Form Data:**
- `file`: The file to upload
- `alt_text` (optional): Alt text for images

**Response:**
```json
{
  "success": true,
  "message": "File uploaded successfully",
  "data": {
    "id": "uuid",
    "filename": "file-1234567890.jpg",
    "original_filename": "image.jpg",
    "file_path": "images/file-1234567890.jpg",
    "file_type": "image",
    "mime_type": "image/jpeg",
    "file_size": 102400,
    "alt_text": "Description",
    "url": "/api/media/file/uuid",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

### PUT /api/media/:id

Update media metadata (Admin only).

**Request:**
```json
{
  "alt_text": "Updated alt text"
}
```

### DELETE /api/media/:id

Delete media file (Admin only).

---

## Portfolio API

### GET /api/portfolio

Get all portfolio projects.

**Query Parameters:**
- `published_only` (optional): Return only published projects
- `featured_only` (optional): Return only featured projects
- `status` (optional): Filter by status (completed, ongoing, upcoming)
- `limit` (optional): Limit results
- `offset` (optional): Pagination offset

### GET /api/portfolio/:id

Get portfolio project by ID (includes associated media).

### GET /api/portfolio/slug/:slug

Get published portfolio project by slug (public endpoint).

**Example Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "Office Building Construction",
    "slug": "office-building-construction",
    "description": "Modern office building",
    "content": "Detailed project description...",
    "location": "New York, NY",
    "project_date": "2023-06-15",
    "status": "completed",
    "featured_image_path": "/uploads/images/...",
    "is_featured": true,
    "is_published": true,
    "media": [
      {
        "id": "uuid",
        "filename": "image1.jpg",
        "file_path": "images/...",
        "url": "/api/media/file/uuid",
        "order_index": 0
      }
    ]
  }
}
```

### POST /api/portfolio

Create a new portfolio project (Admin only).

**Request:**
```json
{
  "title": "Office Building Construction",
  "slug": "office-building-construction",
  "description": "Modern office building",
  "content": "Detailed project description...",
  "location": "New York, NY",
  "project_date": "2023-06-15",
  "status": "completed",
  "featured_image_id": "uuid",
  "is_featured": true,
  "is_published": false,
  "media_ids": ["uuid1", "uuid2", "uuid3"]
}
```

### PUT /api/portfolio/:id

Update portfolio project (Admin only).

### DELETE /api/portfolio/:id

Delete portfolio project (Admin only).

---

## Homepage API

### GET /api/homepage/sections

Get all homepage sections.

**Query Parameters:**
- `include_inactive` (optional): Include inactive sections

**Example Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "section_key": "hero",
      "title": "Welcome to Our Company",
      "content": "Hero section content...",
      "image_path": "/uploads/images/...",
      "video_path": null,
      "order_index": 0,
      "is_active": true,
      "additional_data": { ... }
    }
  ]
}
```

### GET /api/homepage/sections/:key

Get homepage section by key.

### PUT /api/homepage/sections/:key

Create or update homepage section (Admin only).

**Request:**
```json
{
  "title": "Welcome to Our Company",
  "content": "Hero section content...",
  "image_id": "uuid",
  "video_id": null,
  "order_index": 0,
  "is_active": true,
  "additional_data": {
    "button_text": "Learn More",
    "button_link": "/about"
  }
}
```

### DELETE /api/homepage/sections/:key

Delete homepage section (Admin only).

---

## Security

### Implemented Security Measures

1. **Helmet.js**: Sets various HTTP headers for security
2. **CORS**: Configurable cross-origin resource sharing
3. **Rate Limiting**: Prevents brute force attacks (100 requests per 15 minutes per IP)
4. **JWT Authentication**: Secure token-based authentication
5. **Password Hashing**: bcryptjs with salt rounds
6. **Input Validation**: express-validator for request validation
7. **SQL Injection Protection**: Parameterized queries (pg library)
8. **File Upload Security**:
   - File type validation
   - File size limits
   - Secure file storage
   - Unique filenames

### Best Practices

- Always use HTTPS in production
- Store sensitive credentials in environment variables
- Rotate JWT secrets regularly
- Implement proper CORS origins in production
- Regularly update dependencies
- Use strong passwords
- Implement proper logging and monitoring

## Error Handling

The API uses a centralized error handling middleware that:

- Handles PostgreSQL errors (unique violations, foreign key violations, etc.)
- Validates JWT tokens
- Handles file upload errors
- Returns appropriate HTTP status codes
- Provides meaningful error messages
- Logs errors for debugging (in development mode)

**Common HTTP Status Codes:**
- `200`: Success
- `201`: Created
- `400`: Bad Request (validation errors)
- `401`: Unauthorized (missing/invalid token)
- `403`: Forbidden (insufficient permissions)
- `404`: Not Found
- `409`: Conflict (duplicate entry)
- `500`: Internal Server Error

## Development

### Running in Development Mode

```bash
npm run dev
```

This uses nodemon to automatically restart the server on file changes.

### Database Migrations

```bash
npm run migrate
```

### Seeding Database

```bash
node scripts/seed.js
```

## Production Deployment

1. Set `NODE_ENV=production` in `.env`
2. Use a strong `JWT_SECRET`
3. Configure proper CORS origins
4. Set up PostgreSQL connection pooling
5. Use a reverse proxy (nginx) for serving static files
6. Set up proper logging and monitoring
7. Use process manager (PM2) for running the application
8. Set up SSL/TLS certificates
9. Configure backup strategy for database and uploads

## License

ISC

