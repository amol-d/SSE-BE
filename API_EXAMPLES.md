# API Request/Response Examples

This document provides detailed request and response examples for all API endpoints.

## Authentication

### Login

**Request:**
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@construction.com",
  "password": "admin123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjEyMzQ1NiIsImVtYWlsIjoiYWRtaW5AY29uc3RydWN0aW9uLmNvbSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTcwNDE2MDAwMCwiZXhwIjoxNzA0NzY0ODAwfQ.signature",
    "user": {
      "id": "12345678-1234-1234-1234-123456789012",
      "email": "admin@construction.com",
      "full_name": "Administrator",
      "role": "admin"
    }
  }
}
```

**Response (401 Unauthorized):**
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

### Validate Token

**Request:**
```http
GET /api/auth/validate
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "12345678-1234-1234-1234-123456789012",
      "email": "admin@construction.com",
      "full_name": "Administrator",
      "role": "admin"
    }
  }
}
```

---

## Menus

### Get All Menus

**Request:**
```http
GET /api/menus?menu_type=main&include_inactive=false
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "menu-001",
      "title": "Home",
      "slug": "home",
      "menu_type": "main",
      "order_index": 0,
      "parent_id": null,
      "link_url": "/",
      "is_external": false,
      "is_active": true,
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z",
      "children": [
        {
          "id": "menu-002",
          "title": "Submenu Item",
          "slug": "submenu-item",
          "parent_id": "menu-001",
          "children": []
        }
      ]
    },
    {
      "id": "menu-003",
      "title": "About",
      "slug": "about",
      "menu_type": "main",
      "order_index": 1,
      "parent_id": null,
      "link_url": "/about",
      "is_external": false,
      "is_active": true,
      "children": []
    }
  ]
}
```

### Create Menu

**Request:**
```http
POST /api/menus
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Services",
  "slug": "services",
  "menu_type": "main",
  "order_index": 2,
  "link_url": "/services",
  "is_external": false,
  "is_active": true
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Menu created successfully",
  "data": {
    "id": "menu-004",
    "title": "Services",
    "slug": "services",
    "menu_type": "main",
    "order_index": 2,
    "parent_id": null,
    "link_url": "/services",
    "is_external": false,
    "is_active": true,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

### Update Menu

**Request:**
```http
PUT /api/menus/menu-004
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Our Services",
  "is_active": true
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Menu updated successfully",
  "data": {
    "id": "menu-004",
    "title": "Our Services",
    "slug": "services",
    "menu_type": "main",
    "order_index": 2,
    "parent_id": null,
    "link_url": "/services",
    "is_external": false,
    "is_active": true,
    "updated_at": "2024-01-01T01:00:00.000Z"
  }
}
```

---

## Pages

### Get All Pages

**Request:**
```http
GET /api/pages?published_only=true&limit=10&offset=0
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "page-001",
      "title": "About Us",
      "slug": "about-us",
      "content": "<p>Welcome to our construction company...</p>",
      "excerpt": "Learn about our company history and values",
      "meta_title": "About Us | Construction Company",
      "meta_description": "Learn about our company history and values",
      "featured_image_id": "media-001",
      "featured_image_path": "images/featured-about.jpg",
      "is_published": true,
      "published_at": "2024-01-01T00:00:00.000Z",
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### Get Page by Slug

**Request:**
```http
GET /api/pages/slug/about-us
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "page-001",
    "title": "About Us",
    "slug": "about-us",
    "content": "<p>Welcome to our construction company...</p>",
    "excerpt": "Learn about our company history and values",
    "meta_title": "About Us | Construction Company",
    "meta_description": "Learn about our company history and values",
    "featured_image_id": "media-001",
    "featured_image_path": "images/featured-about.jpg",
    "featured_image_alt": "Construction site",
    "is_published": true,
    "published_at": "2024-01-01T00:00:00.000Z",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

### Create Page

**Request:**
```http
POST /api/pages
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Contact Us",
  "slug": "contact-us",
  "content": "<h1>Get in Touch</h1><p>Contact information...</p>",
  "excerpt": "Get in touch with our team",
  "meta_title": "Contact Us | Construction Company",
  "meta_description": "Get in touch with our construction team",
  "featured_image_id": "media-002",
  "is_published": false
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Page created successfully",
  "data": {
    "id": "page-002",
    "title": "Contact Us",
    "slug": "contact-us",
    "content": "<h1>Get in Touch</h1><p>Contact information...</p>",
    "excerpt": "Get in touch with our team",
    "meta_title": "Contact Us | Construction Company",
    "meta_description": "Get in touch with our construction team",
    "featured_image_id": "media-002",
    "is_published": false,
    "published_at": null,
    "created_by": "user-001",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

---

## Media

### Upload Media

**Request:**
```http
POST /api/media/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: [binary file data]
alt_text: "Building construction site"
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "File uploaded successfully",
  "data": {
    "id": "media-003",
    "filename": "file-1704160000000-123456789.jpg",
    "original_filename": "construction-site.jpg",
    "file_path": "images/file-1704160000000-123456789.jpg",
    "file_type": "image",
    "mime_type": "image/jpeg",
    "file_size": 245760,
    "alt_text": "Building construction site",
    "uploaded_by": "user-001",
    "url": "/api/media/file/media-003",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

### Get Media List

**Request:**
```http
GET /api/media?file_type=image&limit=20&offset=0
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "media-001",
      "filename": "file-123.jpg",
      "original_filename": "image.jpg",
      "file_path": "images/file-123.jpg",
      "file_type": "image",
      "mime_type": "image/jpeg",
      "file_size": 102400,
      "alt_text": "Description",
      "url": "/api/media/file/media-001",
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### Get Media File

**Request:**
```http
GET /api/media/file/media-001
```

**Response (200 OK):**
- Content-Type: image/jpeg
- Returns the actual image file

---

## Portfolio

### Get All Portfolio Projects

**Request:**
```http
GET /api/portfolio?published_only=true&status=completed&limit=10
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "portfolio-001",
      "title": "Modern Office Building",
      "slug": "modern-office-building",
      "description": "A state-of-the-art office building",
      "content": "Full project description...",
      "location": "New York, NY",
      "project_date": "2023-06-15",
      "status": "completed",
      "featured_image_id": "media-010",
      "featured_image_path": "images/office-building.jpg",
      "is_featured": true,
      "is_published": true,
      "published_at": "2024-01-01T00:00:00.000Z",
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### Get Portfolio Project by Slug

**Request:**
```http
GET /api/portfolio/slug/modern-office-building
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "portfolio-001",
    "title": "Modern Office Building",
    "slug": "modern-office-building",
    "description": "A state-of-the-art office building",
    "content": "Full project description with details...",
    "location": "New York, NY",
    "project_date": "2023-06-15",
    "status": "completed",
    "featured_image_id": "media-010",
    "featured_image_path": "images/office-building.jpg",
    "featured_image_alt": "Modern office building exterior",
    "is_featured": true,
    "is_published": true,
    "published_at": "2024-01-01T00:00:00.000Z",
    "media": [
      {
        "id": "media-010",
        "filename": "office-building-1.jpg",
        "file_path": "images/office-building-1.jpg",
        "file_type": "image",
        "mime_type": "image/jpeg",
        "file_size": 512000,
        "url": "/api/media/file/media-010",
        "order_index": 0
      },
      {
        "id": "media-011",
        "filename": "office-building-2.jpg",
        "file_path": "images/office-building-2.jpg",
        "file_type": "image",
        "mime_type": "image/jpeg",
        "file_size": 498000,
        "url": "/api/media/file/media-011",
        "order_index": 1
      }
    ],
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

### Create Portfolio Project

**Request:**
```http
POST /api/portfolio
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Residential Complex",
  "slug": "residential-complex",
  "description": "A beautiful residential complex",
  "content": "Full project description...",
  "location": "Los Angeles, CA",
  "project_date": "2023-12-01",
  "status": "ongoing",
  "featured_image_id": "media-020",
  "is_featured": false,
  "is_published": true,
  "media_ids": ["media-020", "media-021", "media-022"]
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Portfolio project created successfully",
  "data": {
    "id": "portfolio-002",
    "title": "Residential Complex",
    "slug": "residential-complex",
    "description": "A beautiful residential complex",
    "content": "Full project description...",
    "location": "Los Angeles, CA",
    "project_date": "2023-12-01",
    "status": "ongoing",
    "featured_image_id": "media-020",
    "is_featured": false,
    "is_published": true,
    "published_at": "2024-01-01T00:00:00.000Z",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

---

## Homepage Sections

### Get All Homepage Sections

**Request:**
```http
GET /api/homepage/sections
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "section-001",
      "section_key": "hero",
      "title": "Welcome to Our Company",
      "content": "We build the future, one project at a time.",
      "image_id": "media-100",
      "video_id": null,
      "image_path": "images/hero-banner.jpg",
      "video_path": null,
      "order_index": 0,
      "is_active": true,
      "additional_data": {
        "button_text": "Get Started",
        "button_link": "/contact"
      },
      "created_at": "2024-01-01T00:00:00.000Z"
    },
    {
      "id": "section-002",
      "section_key": "about",
      "title": "About Us",
      "content": "We have been serving the community for over 20 years...",
      "image_id": "media-101",
      "video_id": null,
      "image_path": "images/about-section.jpg",
      "video_path": null,
      "order_index": 1,
      "is_active": true,
      "additional_data": null,
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### Get Homepage Section by Key

**Request:**
```http
GET /api/homepage/sections/hero
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "section-001",
    "section_key": "hero",
    "title": "Welcome to Our Company",
    "content": "We build the future, one project at a time.",
    "image_id": "media-100",
    "video_id": null,
    "image_path": "images/hero-banner.jpg",
    "video_path": null,
    "order_index": 0,
    "is_active": true,
    "additional_data": {
      "button_text": "Get Started",
      "button_link": "/contact"
    },
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

### Update Homepage Section

**Request:**
```http
PUT /api/homepage/sections/hero
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Building Excellence Since 2000",
  "content": "Updated hero content...",
  "image_id": "media-102",
  "order_index": 0,
  "is_active": true,
  "additional_data": {
    "button_text": "View Projects",
    "button_link": "/portfolio",
    "subtitle": "Quality Construction Services"
  }
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Homepage section updated successfully",
  "data": {
    "id": "section-001",
    "section_key": "hero",
    "title": "Building Excellence Since 2000",
    "content": "Updated hero content...",
    "image_id": "media-102",
    "video_id": null,
    "order_index": 0,
    "is_active": true,
    "additional_data": {
      "button_text": "View Projects",
      "button_link": "/portfolio",
      "subtitle": "Quality Construction Services"
    },
    "updated_at": "2024-01-01T01:00:00.000Z"
  }
}
```

---

## Error Responses

### Validation Error (400)

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "msg": "Title is required",
      "param": "title",
      "location": "body"
    },
    {
      "msg": "Valid email is required",
      "param": "email",
      "location": "body"
    }
  ]
}
```

### Unauthorized (401)

```json
{
  "success": false,
  "message": "No token provided or invalid format"
}
```

### Forbidden (403)

```json
{
  "success": false,
  "message": "Admin access required"
}
```

### Not Found (404)

```json
{
  "success": false,
  "message": "Page not found"
}
```

### Conflict (409)

```json
{
  "success": false,
  "message": "Slug already exists"
}
```

### Internal Server Error (500)

```json
{
  "success": false,
  "message": "Internal server error"
}
```

