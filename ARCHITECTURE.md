# Architecture Overview

## System Architecture

```
┌─────────────┐
│   Client    │ (Web Frontend / Mobile Apps)
│  (Browser)  │
└──────┬──────┘
       │ HTTP/REST API
       │
┌──────▼─────────────────────────────────────┐
│          Express.js Server                 │
│  ┌──────────────────────────────────────┐ │
│  │  Middleware Layer                    │ │
│  │  - Helmet (Security Headers)         │ │
│  │  - CORS                              │ │
│  │  - Rate Limiting                     │ │
│  │  - Body Parser                       │ │
│  │  - Authentication (JWT)              │ │
│  │  - Error Handler                     │ │
│  └──────────────────────────────────────┘ │
│  ┌──────────────────────────────────────┐ │
│  │  Route Layer                         │ │
│  │  - /api/auth                         │ │
│  │  - /api/menus                        │ │
│  │  - /api/pages                        │ │
│  │  - /api/media                        │ │
│  │  - /api/portfolio                    │ │
│  │  - /api/homepage                     │ │
│  └──────────────────────────────────────┘ │
│  ┌──────────────────────────────────────┐ │
│  │  Controller Layer                    │ │
│  │  - Business Logic                    │ │
│  │  - Request Processing                │ │
│  │  - Response Formatting               │ │
│  └──────────────────────────────────────┘ │
└──────┬─────────────────────────────────────┘
       │
       │ SQL Queries (Parameterized)
       │
┌──────▼──────────────┐
│   PostgreSQL DB     │
│  ┌──────────────┐   │
│  │ Tables:      │   │
│  │ - users      │   │
│  │ - menus      │   │
│  │ - pages      │   │
│  │ - media      │   │
│  │ - portfolio  │   │
│  │ - homepage   │   │
│  └──────────────┘   │
└─────────────────────┘
```

## Database Schema Relationships

```
users
  ├── id (PK)
  └── ...

menus
  ├── id (PK)
  ├── parent_id (FK -> menus.id) [Self-referential]
  └── ...

pages
  ├── id (PK)
  ├── featured_image_id (FK -> media.id)
  ├── created_by (FK -> users.id)
  └── ...

media
  ├── id (PK)
  ├── uploaded_by (FK -> users.id)
  └── ...

homepage_sections
  ├── id (PK)
  ├── image_id (FK -> media.id)
  ├── video_id (FK -> media.id)
  └── ...

portfolio_projects
  ├── id (PK)
  ├── featured_image_id (FK -> media.id)
  ├── created_by (FK -> users.id)
  └── ...

portfolio_project_media (Junction Table)
  ├── id (PK)
  ├── project_id (FK -> portfolio_projects.id)
  ├── media_id (FK -> media.id)
  └── ...
```

## Authentication Flow

```
1. User Login
   POST /api/auth/login
   {
     email: "user@example.com",
     password: "password123"
   }
   │
   ▼
2. Server validates credentials
   - Check user exists
   - Verify password (bcrypt)
   - Check if account is active
   │
   ▼
3. Generate JWT Token
   - Payload: { id, email, role }
   - Signed with JWT_SECRET
   - Expires in 7 days (configurable)
   │
   ▼
4. Return token to client
   {
     token: "eyJhbGciOiJIUzI1NiIs...",
     user: { id, email, role }
   }
   │
   ▼
5. Client stores token
   - localStorage / sessionStorage
   - Include in Authorization header for subsequent requests
   │
   ▼
6. Protected Routes
   - Middleware checks Authorization header
   - Validates JWT token
   - Attaches user info to req.user
   - Proceeds to controller
```

## File Upload Flow

```
1. Client uploads file
   POST /api/media/upload
   Content-Type: multipart/form-data
   Authorization: Bearer <token>
   │
   ▼
2. Multer middleware
   - Validates file type (image/video/pdf)
   - Validates file size
   - Generates unique filename
   - Saves to appropriate directory:
     - images/ → uploads/images/
     - videos/ → uploads/videos/
     - pdfs/ → uploads/pdfs/
   │
   ▼
3. Controller processes upload
   - Determines file type
   - Stores metadata in database
   - Returns media object with URL
   │
   ▼
4. File retrieval
   GET /api/media/file/:id
   - Looks up file in database
   - Reads file from disk
   - Serves with appropriate Content-Type
```

## Request/Response Flow

```
Client Request
    │
    ▼
Express Router
    │
    ▼
Middleware Stack
    ├── Helmet (Security headers)
    ├── CORS (Cross-origin)
    ├── Rate Limiter
    ├── Body Parser
    ├── Authentication (if protected route)
    └── Validation (if applicable)
    │
    ▼
Controller
    ├── Extract data from request
    ├── Validate business rules
    ├── Call database operations
    ├── Format response
    └── Send response
    │
    ▼
Database Query
    ├── Parameterized queries (SQL injection protection)
    └── Return results
    │
    ▼
Response to Client
    ├── Success: 200/201 with data
    └── Error: 4xx/5xx with error message
```

## Security Layers

1. **Network Level**
   - HTTPS (production)
   - CORS restrictions
   - Rate limiting

2. **Application Level**
   - Helmet.js (security headers)
   - Input validation (express-validator)
   - Parameterized SQL queries
   - JWT token validation
   - Password hashing (bcrypt)

3. **Data Level**
   - File type validation
   - File size limits
   - Secure file storage
   - Database constraints

## Error Handling Strategy

```
Error Occurs
    │
    ▼
try/catch in Controller
    │
    ▼
next(error) → Error Handler Middleware
    │
    ▼
Error Handler
    ├── Identify error type
    │   ├── PostgreSQL errors
    │   ├── Validation errors
    │   ├── JWT errors
    │   ├── Multer errors
    │   └── Generic errors
    │
    ▼
Format Error Response
    ├── Appropriate HTTP status code
    ├── User-friendly message
    └── Error details (development only)
    │
    ▼
Send Response to Client
```

## Folder Structure Rationale

- **config/**: Centralized configuration management
- **controllers/**: Business logic and request handling
- **database/**: Database schema and connection management
- **middleware/**: Reusable middleware functions
- **routes/**: Route definitions and mapping
- **scripts/**: Utility scripts (migrations, seeding)
- **utils/**: Helper functions and utilities
- **uploads/**: User-uploaded files (gitignored)

## Scalability Considerations

1. **Database**
   - Indexed columns for fast queries
   - Connection pooling
   - Prepared statements

2. **File Storage**
   - Organized by type (images/videos/pdfs)
   - Unique filenames prevent conflicts
   - Can be moved to cloud storage (S3, etc.)

3. **API Design**
   - RESTful structure
   - Pagination support
   - Efficient queries (JOINs, selective fields)

4. **Security**
   - Token-based auth (stateless)
   - Rate limiting per IP
   - Input validation and sanitization

## Future Enhancements

- Caching layer (Redis)
- Background job processing
- File storage in cloud (S3, Cloudinary)
- API versioning
- Comprehensive logging
- Monitoring and analytics
- Webhook support
- GraphQL endpoint (if needed)

