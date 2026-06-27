# Sadat University Platform — Backend Documentation
**Stack:** Express.js + PostgreSQL
**Version:** 2.0.0 (Updated — aligned with Frontend Requirements PDF)
**Date:** June 2026



## Table of Contents

1. [Project Overview](#1-project-overview)
2. [System Architecture](#2-system-architecture)
3. [User Roles](#3-user-roles)
4. [Database Schema](#4-database-schema)
5. [API Endpoints](#5-api-endpoints)
6. [Authentication & Authorization](#6-authentication--authorization)
7. [Middleware Structure](#7-middleware-structure)
8. [Folder Structure (Backend)](#8-folder-structure-backend)
9. [Environment Variables](#9-environment-variables)
10. [File Uploads](#10-file-uploads) 🆕
11. [Notes & Open Decisions](#11-notes--open-decisions) 🆕

---

## 1. Project Overview

Sadat University is a full university platform that serves multiple user types:
- Public visitors browsing university info, news, colleges, faculty, rankings, centers
- Students managing their profiles and dashboards
- Doctors (faculty members) with their own dashboards
- College Admins managing their specific college data
- Super Admins managing the entire platform

---

## 2. System Architecture

```
Client (React Frontend)
        │
        ▼
  Express.js API Server
        │
   ┌────┴────┐
   │         │
Middleware  Routes
(Auth, RBAC) │
             │
        Controllers
             │
        Services / DB Layer
             │
        PostgreSQL Database
```

### Key Design Decisions
- **JWT-based authentication** for all protected routes
- **Role-Based Access Control (RBAC)** with 4 roles: `student`, `doctor`, `college_admin`, `super_admin`
- **RESTful API** design
- **Separate routers** per domain (auth, colleges, news, faculty, centers, etc.)
- 🆕 **Centralized file upload endpoint** (`/api/upload`) used by all roles (avatars, CVs, news images, media)

> ⚠️ **Role naming — يحتاج تأكيد مع الفرونت:** الفرونت إند (حسب ملف الـ PDF) يستخدم القيم `'SUPER_ADMIN'` و `'admin'` (للـ college admin) و `'doctor'` و `'student'` كقيم لحقل `role` في الكود الفعلي. هذا المستند يستخدم `super_admin` و `college_admin` (snake_case) للاتساق الداخلي في قاعدة البيانات والـ API، لكن **لازم يتفق الفريقين** إما على:
> - أن الـ backend يخزن ويرجع القيم بنفس صيغة الفرونت حرفيًا (`SUPER_ADMIN`, `admin`)، أو
> - أن الفرونت يُعدَّل ليتطابق مع `super_admin` / `college_admin`، أو
> - عمل mapping/normalization layer في الـ backend عند الإرسال والاستقبال.
>
> هذا المستند سيفترض الخيار الثالث (mapping layer) كحل مؤقت، ويُفضَّل توحيد القيم بشكل نهائي قبل الإطلاق.

---

## 3. User Roles

| Role (DB value)  | Frontend value (PDF) | Description                                      | Dashboard Route              |
|-------------------|----------------------|---------------------------------------------------|-------------------------------|
| `student`         | `student`             | Enrolled student                                  | `/student/dashboard`, `/student/profile` |
| `doctor`           | `doctor`               | Faculty member / professor                       | `/doctor/dashboard`          |
| `college_admin`    | `admin`                | Admin for a specific college                      | `/dashboard/college-admin/*` |
| `super_admin`      | `SUPER_ADMIN`           | Full platform control                              | `/dashboard/super-admin/*`   |

### 3.1 Detailed Capabilities per Role 🆕

**Super Admin**
- Home content management (Hero section, About Us summary, key statistics)
- News: full CRUD
- President info management (Name, Message, Image)
- Colleges: Create / Update / Delete (name, name_ar, icon)
- Universities (partner/related): full CRUD
- Rankings: full CRUD
- Media gallery: upload/remove (images/videos + description)
- Admins management: create/update/delete College Admin accounts, assign `college_id` — **only role that can create other admins**
- Settings: Site Name, Contact Email, Phone Numbers, Social Media links
- 🆕 **Centers management**: full CRUD + toggle status (`active` / `inactive`)

**College Admin**
- Overview/stats scoped to their own college only
- Departments: full CRUD (scoped to their `college_id`)
- Programs: full CRUD (scoped to their `college_id`)
- Staff/Faculty: add/edit/remove doctors associated with their college
- Dean section: update Dean's Name, Profile Image, Welcome Message for their college
- **Must be forbidden from modifying another college's data** (enforced via middleware, see §6)

**Doctor / Faculty**
- View own public profile
- Edit own profile: name, specialization, bio, contact details, office hours
- 🆕 Upload/update CV document (PDF)
- 🆕 Manage portfolio URL
- 🆕 Specify spoken languages (array)
- 🆕 Select which colleges they're affiliated with (many-to-many, not single FK)
- *(Future)* manage assigned courses, schedules, grades

**Student**
- View own profile: major, GPA, completed credits, enrollment year
- Edit own profile: phone, university email, profile photo, password
- *(Future)* course registrations, grades, schedules

---

## 4. Database Schema

### 4.1 `users`
```sql
CREATE TABLE users (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) UNIQUE NOT NULL,
  password    VARCHAR(255) NOT NULL,
  role        VARCHAR(20) NOT NULL CHECK (role IN ('student', 'doctor', 'college_admin', 'super_admin')),
  college_id  INTEGER REFERENCES colleges(id) ON DELETE SET NULL,
  created_at  TIMESTAMP DEFAULT NOW(),
  updated_at  TIMESTAMP DEFAULT NOW()
);
```
> Note: `college_id` here is mainly relevant for `college_admin` users. For `doctor` users, college affiliation is many-to-many — see `doctor_colleges` 🆕 below, not this column.

### 4.2 `colleges`
```sql
CREATE TABLE colleges (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(150) NOT NULL,
  name_ar     VARCHAR(150),
  slug        VARCHAR(100) UNIQUE NOT NULL,   -- e.g. 'computer-science', 'pharmacy', 'tourism'
  icon        VARCHAR(50),
  description TEXT,
  dean_id     INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at  TIMESTAMP DEFAULT NOW()
);
```

### 4.3 `departments`
```sql
CREATE TABLE departments (
  id          SERIAL PRIMARY KEY,
  college_id  INTEGER NOT NULL REFERENCES colleges(id) ON DELETE CASCADE,
  name        VARCHAR(150) NOT NULL,
  name_ar     VARCHAR(150),
  description TEXT,
  created_at  TIMESTAMP DEFAULT NOW()
);
```

### 4.4 `programs`
```sql
CREATE TABLE programs (
  id            SERIAL PRIMARY KEY,
  college_id    INTEGER NOT NULL REFERENCES colleges(id) ON DELETE CASCADE,
  department_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
  name          VARCHAR(150) NOT NULL,
  name_ar       VARCHAR(150),
  type          VARCHAR(50),              -- 🆕 e.g. 'bachelor', 'master', 'phd' (per frontend PDF §3.C)
  duration_years INTEGER,
  description   TEXT,
  created_at    TIMESTAMP DEFAULT NOW()
);
```

### 4.5 `staff` (faculty / doctors)
```sql
CREATE TABLE staff (
  id              SERIAL PRIMARY KEY,
  user_id         INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  college_id      INTEGER REFERENCES colleges(id) ON DELETE SET NULL,  -- primary/home college
  title           VARCHAR(100),              -- e.g. 'Dr.', 'Prof.'
  specialization  VARCHAR(200),
  bio             TEXT,
  photo_url       VARCHAR(500),
  email           VARCHAR(150),
  cv_url          VARCHAR(500),              -- 🆕 link to uploaded CV PDF
  portfolio_url   VARCHAR(500),              -- 🆕 personal portfolio link
  office_hours    VARCHAR(255),              -- 🆕 e.g. "Sun & Tue, 10am-12pm"
  position        VARCHAR(150),              -- 🆕 e.g. "Department Head", "Lecturer" (per PDF §2.2 Staff Management)
  created_at      TIMESTAMP DEFAULT NOW()
);
```

#### 🆕 `staff_languages`
A doctor can speak multiple languages — modeled as a separate table rather than an array column for relational integrity and easy querying.
```sql
CREATE TABLE staff_languages (
  id        SERIAL PRIMARY KEY,
  staff_id  INTEGER NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
  language  VARCHAR(50) NOT NULL,
  UNIQUE (staff_id, language)
);
```

#### 🆕 `staff_colleges` (many-to-many)
Per the frontend schema, a doctor can be affiliated with **multiple** colleges (e.g. `"colleges": ["computer-science", "engineering"]`), not just one. This junction table supplements the single `college_id` on `staff` (which can represent the "primary" college).
```sql
CREATE TABLE staff_colleges (
  id          SERIAL PRIMARY KEY,
  staff_id    INTEGER NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
  college_id  INTEGER NOT NULL REFERENCES colleges(id) ON DELETE CASCADE,
  UNIQUE (staff_id, college_id)
);
```

### 4.6 `news`
```sql
CREATE TABLE news (
  id          SERIAL PRIMARY KEY,
  title       VARCHAR(255) NOT NULL,
  title_ar    VARCHAR(255),
  content     TEXT NOT NULL,
  content_ar  TEXT,
  image_url   VARCHAR(500),
  published_at TIMESTAMP DEFAULT NOW(),
  created_by  INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at  TIMESTAMP DEFAULT NOW()
);
```

### 4.7 `universities`
```sql
CREATE TABLE universities (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(200) NOT NULL,
  category    VARCHAR(100),              -- e.g. 'national', 'international'
  country     VARCHAR(100),
  location    VARCHAR(255),              -- 🆕 per frontend schema { id, name, location, logo }
  description TEXT,
  logo_url    VARCHAR(500),
  website     VARCHAR(300),
  created_at  TIMESTAMP DEFAULT NOW()
);
```

### 4.8 `rankings`
```sql
CREATE TABLE rankings (
  id           SERIAL PRIMARY KEY,
  title        VARCHAR(200) NOT NULL,
  slug         VARCHAR(150) UNIQUE NOT NULL,
  description  TEXT,
  year         INTEGER,
  university_id INTEGER REFERENCES universities(id) ON DELETE CASCADE,
  rank_value   INTEGER,
  metrics_json JSONB,                    -- 🆕 flexible field for "specific metrics" mentioned in PDF §2.1
  created_at   TIMESTAMP DEFAULT NOW()
);
```

### 4.9 `admissions`
```sql
CREATE TABLE admissions (
  id           SERIAL PRIMARY KEY,
  title        VARCHAR(200) NOT NULL,
  content      TEXT NOT NULL,
  requirements TEXT,
  deadline     DATE,
  created_at   TIMESTAMP DEFAULT NOW()
);
```
> Note: the frontend PDF doesn't explicitly describe an `admissions` entity — it isn't mentioned in §2 or §3. It's kept here since it doesn't conflict with anything, but confirm with the frontend team whether this is actually used before building it out.

### 4.10 `media`
```sql
CREATE TABLE media (
  id           SERIAL PRIMARY KEY,
  url          VARCHAR(500) NOT NULL,
  type         VARCHAR(20) CHECK (type IN ('image', 'video')),
  caption      VARCHAR(255),              -- maps to frontend's "description"
  uploaded_by  INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at   TIMESTAMP DEFAULT NOW()
);
```

### 4.11 `president`
```sql
CREATE TABLE president (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(150) NOT NULL,
  name_ar     VARCHAR(150),
  title       VARCHAR(100),
  bio         TEXT,                      -- maps to frontend's "message"/"Official Word"
  bio_ar      TEXT,
  photo_url   VARCHAR(500),
  updated_at  TIMESTAMP DEFAULT NOW()
);
```

### 4.12 `home_content`
```sql
CREATE TABLE home_content (
  id           SERIAL PRIMARY KEY,
  section      VARCHAR(100) UNIQUE NOT NULL,   -- e.g. 'hero', 'stats', 'welcome', 'about'
  content_json JSONB NOT NULL,
  updated_at   TIMESTAMP DEFAULT NOW(),
  updated_by   INTEGER REFERENCES users(id) ON DELETE SET NULL
);
```
🆕 **Expected sections** (per frontend PDF §2.1 Home Management):
- `hero` → `{ title, subtitle, backgroundImage, ctaText, ctaLink }`
- `about` → `{ summary, image }` (the "About Us" summary)
- `stats` → `{ studentsCount, facultiesCount, programsCount, graduatesCount, ... }`

### 4.13 `settings`
```sql
CREATE TABLE settings (
  id    SERIAL PRIMARY KEY,
  key   VARCHAR(100) UNIQUE NOT NULL,
  value TEXT,
  updated_at TIMESTAMP DEFAULT NOW()
);
```
🆕 **Expected keys** (per frontend PDF §2.1 Settings Management) — should be seeded on first migration:
`site_name`, `contact_email`, `contact_phone`, `social_facebook`, `social_twitter`, `social_instagram`, `social_linkedin`, `social_youtube`.

### 4.14 `student_profiles`
```sql
CREATE TABLE student_profiles (
  id              SERIAL PRIMARY KEY,
  user_id         INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  college_id      INTEGER REFERENCES colleges(id) ON DELETE SET NULL,
  student_id      VARCHAR(50) UNIQUE,         -- University student ID
  major           VARCHAR(150),               -- 🆕 e.g. "Computer Science" (per frontend Student Schema)
  enrollment_year  INTEGER,                    -- 🆕 e.g. 2024 (per frontend Student Schema)
  year_level      INTEGER,                    -- current academic level (1st/2nd/3rd/4th year etc.)
  gpa             DECIMAL(4,2),
  completed_credits INTEGER,                  -- 🆕 per frontend PDF §2.4 Profile Viewing
  phone           VARCHAR(20),
  address         TEXT,
  photo_url       VARCHAR(500),
  updated_at      TIMESTAMP DEFAULT NOW()
);
```

### 🆕 4.15 `centers`
Entirely missing from the previous version of this document. Per frontend PDF §2.1 "Centers Management": Research Centers, Training Centers, etc., managed by Super Admin with full CRUD plus status toggling.
```sql
CREATE TABLE centers (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(200) NOT NULL,
  name_ar     VARCHAR(200),
  description TEXT,
  image_url   VARCHAR(500),
  status      VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_by  INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at  TIMESTAMP DEFAULT NOW(),
  updated_at  TIMESTAMP DEFAULT NOW()
);
```

### 🆕 4.16 `dean_sections`
The frontend PDF models the Dean's section as its own content block per college (Name, Profile Image, Welcome Message), not just a `dean_id` foreign key. This table stores that content directly, while `colleges.dean_id` can still optionally link to a `users` record if the Dean also has a login account.
```sql
CREATE TABLE dean_sections (
  id          SERIAL PRIMARY KEY,
  college_id  INTEGER UNIQUE NOT NULL REFERENCES colleges(id) ON DELETE CASCADE,
  dean_name   VARCHAR(150) NOT NULL,
  dean_name_ar VARCHAR(150),
  message     TEXT,                     -- Welcome Message
  message_ar  TEXT,
  photo_url   VARCHAR(500),
  updated_at  TIMESTAMP DEFAULT NOW()
);
```

### 🆕 4.17 `uploads`
Tracks files uploaded through the centralized `/api/upload` endpoint, so any entity (news, staff, students, media, centers) can reference a managed file rather than a raw external URL.
```sql
CREATE TABLE uploads (
  id           SERIAL PRIMARY KEY,
  url          VARCHAR(500) NOT NULL,
  file_type    VARCHAR(20) CHECK (file_type IN ('image', 'pdf')),
  original_name VARCHAR(255),
  size_bytes   INTEGER,
  uploaded_by  INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at   TIMESTAMP DEFAULT NOW()
);
```

---

## 5. API Endpoints

> **Base URL:** `http://localhost:5000/api`
> Protected routes require: `Authorization: Bearer <token>`

---

### 5.1 Auth — `/api/auth`

| Method | Endpoint         | Auth | Description              |
|--------|-----------------|------|--------------------------|
| POST   | `/auth/register` | ❌   | Register new user (student) |
| POST   | `/auth/login`    | ❌   | Login, returns JWT token |
| GET    | `/auth/me`       | ✅   | Get current user info    |
| POST   | `/auth/logout`   | ✅   | Logout (client-side)     |

**POST /auth/register — Body:**
```json
{
  "name": "Ahmed Mohamed",
  "email": "ahmed@sadat.edu.eg",
  "password": "password123",
  "role": "student",
  "college": "computer-science"
}
```
> 🆕 `college` (slug or id) was added to the register body — confirmed by frontend PDF §4 (`POST /api/auth/register` Body: `{ name, email, password, college }`). Registration is for students only; doctor/admin accounts are created internally (doctors by College Admin, admins by Super Admin).

**POST /auth/login — Body:**
```json
{
  "email": "ahmed@sadat.edu.eg",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "Ahmed Mohamed",
    "email": "ahmed@sadat.edu.eg",
    "role": "student"
  }
}
```

---

### 5.2 Colleges — `/api/colleges`

| Method | Endpoint                      | Auth              | Description                       |
|--------|------------------------------|-------------------|-----------------------------------|
| GET    | `/colleges`                   | ❌               | Get all colleges                  |
| GET    | `/colleges/:id`               | ❌               | Get single college by ID          |
| GET    | `/colleges/:id/departments`   | ❌               | Get departments of a college      |
| GET    | `/colleges/:id/programs`      | ❌               | Get programs of a college         |
| GET    | `/colleges/:id/staff`         | ❌               | Get staff of a college            |
| GET    | `/colleges/:id/dean`          | ❌               | Get dean section info of a college |
| POST   | `/colleges`                   | super_admin       | Create a new college              |
| PUT    | `/colleges/:id`               | super_admin, college_admin (own college) 🆕 | Update college |
| DELETE | `/colleges/:id`               | super_admin       | Delete college                    |
| PUT    | `/colleges/:id/dean`          | college_admin (own college), super_admin 🆕 | Update Dean section (name, image, message) |

> 🆕 `PUT /colleges/:id` was previously `super_admin` only, but the frontend PDF says College Admins manage their own college's overview/data — clarify exact scope with frontend, but Dean section update should definitely be available to the College Admin.

---

### 5.3 Departments — `/api/departments`

| Method | Endpoint                 | Auth                      | Description           |
|--------|--------------------------|----------------------------|------------------------|
| GET    | `/departments`           | ❌                        | Get all departments   |
| GET    | `/departments/:id`       | ❌                        | Get single department |
| POST   | `/departments`           | college_admin, super_admin | Create department     |
| PUT    | `/departments/:id`       | college_admin, super_admin | Update department     |
| DELETE | `/departments/:id`       | college_admin, super_admin | Delete department     |

> ⚠️ Middleware must enforce that a `college_admin` can only create/update/delete departments belonging to **their own** `college_id` (see §6, §11).

---

### 5.4 Programs — `/api/programs`

| Method | Endpoint            | Auth                      | Description        |
|--------|---------------------|-----------------------------|----------------------|
| GET    | `/programs`         | ❌                        | Get all programs   |
| GET    | `/programs/:id`     | ❌                        | Get single program |
| POST   | `/programs`         | college_admin, super_admin | Create program     |
| PUT    | `/programs/:id`     | college_admin, super_admin | Update program     |
| DELETE | `/programs/:id`     | college_admin, super_admin | Delete program     |

---

### 5.5 Faculty (Staff / Doctors) — `/api/faculty`

| Method | Endpoint              | Auth                      | Description                  |
|--------|---------------------- |-----------------------------|--------------------------------|
| GET    | `/faculty`            | ❌                        | Get all faculty members (public directory) |
| GET    | `/faculty/:id`        | ❌                        | Get single doctor public profile |
| GET    | `/faculty/college/:id`| ❌                        | Get faculty by college       |
| POST   | `/faculty`            | college_admin, super_admin | Create faculty member        |
| PUT    | `/faculty/:id`        | college_admin, super_admin, doctor (own profile) 🆕 | Update faculty member |
| DELETE | `/faculty/:id`        | college_admin, super_admin | Delete faculty member        |

> 🆕 `PUT /faculty/:id` now also allows the doctor to edit **their own** profile (bio, specialization, photo, CV, portfolio, languages, affiliated colleges, office hours) — required per frontend PDF §2.3 "Profile Editing". Middleware must check `req.user.id === staff.user_id` OR role is admin/super_admin.

---

### 5.6 News — `/api/news`

| Method | Endpoint        | Auth        | Description         |
|--------|-----------------|-------------|----------------------|
| GET    | `/news`         | ❌          | Get all news        |
| GET    | `/news/:id`     | ❌          | Get single news     |
| POST   | `/news`         | super_admin | Create news article |
| PUT    | `/news/:id`     | super_admin | Update news article |
| DELETE | `/news/:id`     | super_admin | Delete news article |

---

### 5.7 Rankings — `/api/rankings`

| Method | Endpoint             | Auth        | Description              |
|--------|----------------------|-------------|----------------------------|
| GET    | `/rankings`          | ❌          | Get all rankings         |
| GET    | `/rankings/:slug`    | ❌          | Get ranking by slug      |
| POST   | `/rankings`          | super_admin | Create ranking           |
| PUT    | `/rankings/:id`      | super_admin | Update ranking           |
| DELETE | `/rankings/:id`      | super_admin | Delete ranking           |

---

### 5.8 Universities — `/api/universities`

| Method | Endpoint                      | Auth        | Description                 |
|--------|--------------------------------|-------------|-------------------------------|
| GET    | `/universities`               | ❌          | Get all universities        |
| GET    | `/universities/:category`     | ❌          | Get by category             |
| GET    | `/universities/:id`           | ❌          | Get single university       |
| POST   | `/universities`               | super_admin | Create university           |
| PUT    | `/universities/:id`           | super_admin | Update university           |
| DELETE | `/universities/:id`           | super_admin | Delete university           |

---

### 5.9 Admissions — `/api/admissions`

| Method | Endpoint           | Auth        | Description        |
|--------|---------------------|-------------|----------------------|
| GET    | `/admissions`      | ❌          | Get admissions info |
| PUT    | `/admissions/:id`  | super_admin | Update admissions   |

> ⚠️ See note in §4.9 — not explicitly confirmed in the frontend requirements. Verify before building.

---

### 5.10 Media — `/api/media`

| Method | Endpoint        | Auth        | Description     |
|--------|------------------|-------------|-------------------|
| GET    | `/media`        | ❌          | Get all media   |
| POST   | `/media`        | super_admin | Upload media    |
| PUT    | `/media/:id`    | super_admin | Update media (e.g. caption) 🆕 |
| DELETE | `/media/:id`    | super_admin | Delete media    |

---

### 5.11 President — `/api/president`

| Method | Endpoint       | Auth        | Description            |
|--------|------------------|-------------|---------------------------|
| GET    | `/president`   | ❌          | Get president info     |
| PUT    | `/president`   | super_admin | Update president info  |

---

### 5.12 Home Content — `/api/home`

| Method | Endpoint              | Auth        | Description               |
|--------|------------------------|-------------|------------------------------|
| GET    | `/home`               | ❌          | Get all home sections     |
| GET    | `/home/:section`      | ❌          | Get specific section      |
| PUT    | `/home/:section`      | super_admin | Update a home section     |

---

### 5.13 Settings — `/api/settings`

| Method | Endpoint          | Auth        | Description       |
|--------|-------------------|-------------|----------------------|
| GET    | `/settings`       | ❌ (public) 🆕 | Get all settings — frontend needs these publicly (e.g. footer contact info, social links) |
| PUT    | `/settings/:key`  | super_admin | Update setting    |

> 🆕 Changed `GET /settings` from `super_admin`-only to public. Site name, contact email, and social links must be readable by the public-facing site (footer, contact page), per frontend PDF §2.1 ("Site Name, Contact Email... Social Media links"). If there are sensitive keys mixed into this table later, split into a public subset vs. an admin-only subset.

---

### 5.14 Admins Management — `/api/admins`

| Method | Endpoint        | Auth        | Description               |
|--------|------------------|-------------|------------------------------|
| GET    | `/admins`       | super_admin | Get all admins            |
| POST   | `/admins`       | super_admin | Create admin account (assigns `college_id`) |
| PUT    | `/admins/:id`   | super_admin | Update admin              |
| DELETE | `/admins/:id`   | super_admin | Delete admin              |

---

### 5.15 Student — `/api/students`

| Method | Endpoint                 | Auth    | Description              |
|--------|---------------------------|---------|------------------------------|
| GET    | `/students/profile`      | student | Get my profile           |
| PUT    | `/students/profile`      | student | Update my profile        |
| GET    | `/students/dashboard`    | student | Get dashboard data       |
| GET    | `/students/:id`           | student (owner), college_admin, super_admin 🆕 | Get a specific student's profile |
| PUT    | `/students/:id`           | student (owner), super_admin 🆕 | Update a specific student profile by id |

> 🆕 The frontend PDF explicitly lists `GET/PUT /api/students/:id` (Protected: Owner Student) as the endpoint shape, in addition to the `/students/profile` convenience routes already in this document. Both are kept since `/profile` is more convenient for the logged-in user's own dashboard, while `/:id` supports admin lookups.

---

### 5.16 Doctor — `/api/doctors`

| Method | Endpoint               | Auth   | Description           |
|--------|--------------------------|--------|--------------------------|
| GET    | `/doctors/profile`    | doctor | Get my profile        |
| PUT    | `/doctors/profile`    | doctor | Update my profile     |
| GET    | `/doctors/dashboard`  | doctor | Get dashboard data    |

> Note: public doctor profile reads/updates by id are handled via `/api/faculty/:id` (§5.5), matching the frontend PDF's `GET/PUT /api/faculty/:id`. The `/doctors/*` routes above are the doctor's own private dashboard views.

---

### 5.17 Contact — `/api/contact`

| Method | Endpoint    | Auth | Description        |
|--------|-------------|------|----------------------|
| POST   | `/contact`  | ❌   | Send contact form (`{ name, email, subject, message }`) 🆕 |

> 🆕 Body shape confirmed from frontend PDF: `{ name, email, subject, message }` (previous version of this doc didn't specify the body).

---

### 🆕 5.18 Centers — `/api/centers`

Entirely new section — required per frontend PDF §2.1 and §4.

| Method | Endpoint           | Auth        | Description                          |
|--------|---------------------|-------------|------------------------------------------|
| GET    | `/centers`          | ❌          | Get all centers (public)             |
| GET    | `/centers/:id`       | ❌          | Get single center                    |
| POST   | `/centers`          | super_admin | Create center                        |
| PUT    | `/centers/:id`       | super_admin | Update center                        |
| DELETE | `/centers/:id`       | super_admin | Delete center                        |
| PATCH  | `/centers/:id/status`| super_admin | Toggle status between `active`/`inactive` |

**POST /centers — Body:**
```json
{
  "name": "AI Research Center",
  "name_ar": "مركز بحوث الذكاء الاصطناعي",
  "description": "Focused on applied AI research...",
  "image_url": "https://url.to/image.jpg",
  "status": "active"
}
```

---

### 🆕 5.19 File Upload — `/api/upload`

Entirely new section. Required as a shared utility endpoint used across news, staff/doctor profiles (CV, photo), student profiles (photo), media gallery, and centers (image).

| Method | Endpoint    | Auth | Description                                                  |
|--------|-------------|------|----------------------------------------------------------------|
| POST   | `/upload`   | ✅   | Accepts `multipart/form-data`, returns the secure URL of the uploaded file |

**Request:** `multipart/form-data` with a `file` field. Accepts images (`jpg`, `png`, `webp`) and PDFs (for CVs).

**Response:**
```json
{
  "url": "https://res.cloudinary.com/.../cv_ahmed.pdf",
  "fileType": "pdf",
  "originalName": "cv_ahmed.pdf"
}
```

See §10 for implementation details.

---

## 6. Authentication & Authorization

### JWT Flow
```
1. User POSTs to /api/auth/login
2. Server validates credentials
3. Server returns JWT (expires in 7d)
4. Client stores token (localStorage or cookie)
5. Client sends token in every protected request:
   Authorization: Bearer <token>
6. Server middleware verifies token on each request
```

### Middleware Functions

```js
// authMiddleware.js
const protect = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Not authorized' });
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  req.user = await User.findById(decoded.id);
  next();
};

// Role-based access
const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role))
    return res.status(403).json({ message: 'Forbidden' });
  next();
};

// 🆕 Scoped ownership check for College Admins.
// Ensures a college_admin can only mutate resources tied to their own college_id —
// required per frontend PDF §5: "A college admin for collegeA must be forbidden
// from updating /api/colleges/collegeB/*".
const restrictToOwnCollege = (getCollegeIdFromRequest) => (req, res, next) => {
  if (req.user.role === 'super_admin') return next(); // super_admin bypasses scoping
  const targetCollegeId = getCollegeIdFromRequest(req);
  if (req.user.role === 'college_admin' && req.user.college_id !== targetCollegeId) {
    return res.status(403).json({ message: 'Forbidden: not your college' });
  }
  next();
};

// 🆕 Ownership check for self-editable resources (doctor profile, student profile)
const restrictToOwner = (getOwnerUserId) => (req, res, next) => {
  if (['super_admin', 'college_admin'].includes(req.user.role)) return next();
  if (req.user.id !== getOwnerUserId(req)) {
    return res.status(403).json({ message: 'Forbidden: not your resource' });
  }
  next();
};
```

### Route Protection Examples

```js
// Public
router.get('/news', getAllNews);

// Any logged-in user
router.get('/auth/me', protect, getMe);

// Student only
router.get('/students/dashboard', protect, authorize('student'), getStudentDashboard);

// Doctor only
router.get('/doctors/dashboard', protect, authorize('doctor'), getDoctorDashboard);

// College admin or super admin
router.post('/departments', protect, authorize('college_admin', 'super_admin'), createDepartment);

// 🆕 College admin scoped to own college (departments under a specific college)
router.put(
  '/colleges/:collegeId/departments/:id',
  protect,
  authorize('college_admin', 'super_admin'),
  restrictToOwnCollege(req => parseInt(req.params.collegeId)),
  updateDepartment
);

// 🆕 Doctor can edit own faculty profile; admins can edit any
router.put(
  '/faculty/:id',
  protect,
  authorize('doctor', 'college_admin', 'super_admin'),
  restrictToOwner(req => req.staffOwnerUserId), // resolved in controller before this middleware, or via a pre-lookup
  updateFaculty
);

// Super admin only
router.post('/news', protect, authorize('super_admin'), createNews);

// 🆕 Centers — super admin only for mutations
router.post('/centers', protect, authorize('super_admin'), createCenter);
router.patch('/centers/:id/status', protect, authorize('super_admin'), toggleCenterStatus);
```

---

## 7. Middleware Structure

```js
// app.js or server.js
app.use(express.json());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(helmet());
app.use(morgan('dev'));

// Routes
app.use('/api/auth',         authRoutes);
app.use('/api/colleges',     collegeRoutes);
app.use('/api/departments',  departmentRoutes);
app.use('/api/programs',     programRoutes);
app.use('/api/faculty',      facultyRoutes);
app.use('/api/news',         newsRoutes);
app.use('/api/rankings',     rankingRoutes);
app.use('/api/universities', universityRoutes);
app.use('/api/admissions',   admissionsRoutes);
app.use('/api/media',        mediaRoutes);
app.use('/api/president',    presidentRoutes);
app.use('/api/home',         homeRoutes);
app.use('/api/settings',     settingsRoutes);
app.use('/api/admins',       adminRoutes);
app.use('/api/students',     studentRoutes);
app.use('/api/doctors',      doctorRoutes);
app.use('/api/contact',      contactRoutes);
app.use('/api/centers',      centerRoutes);     // 🆕
app.use('/api/upload',       uploadRoutes);     // 🆕

// Error handler
app.use(errorHandler);
```

---

## 8. Folder Structure (Backend)

```
backend/
├── src/
│   ├── config/
│   │   └── db.js               # PostgreSQL pool config
│   ├── middleware/
│   │   ├── authMiddleware.js    # JWT protect + authorize + ownership/scoping 🆕
│   │   ├── errorHandler.js      # Global error handler
│   │   └── uploadMiddleware.js  # Multer config for file uploads
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── collegeRoutes.js
│   │   ├── departmentRoutes.js
│   │   ├── programRoutes.js
│   │   ├── facultyRoutes.js
│   │   ├── newsRoutes.js
│   │   ├── rankingRoutes.js
│   │   ├── universityRoutes.js
│   │   ├── admissionsRoutes.js
│   │   ├── mediaRoutes.js
│   │   ├── presidentRoutes.js
│   │   ├── homeRoutes.js
│   │   ├── settingsRoutes.js
│   │   ├── adminRoutes.js
│   │   ├── studentRoutes.js
│   │   ├── doctorRoutes.js
│   │   ├── contactRoutes.js
│   │   ├── centerRoutes.js       # 🆕
│   │   └── uploadRoutes.js       # 🆕
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── collegeController.js
│   │   ├── departmentController.js
│   │   ├── programController.js
│   │   ├── facultyController.js
│   │   ├── newsController.js
│   │   ├── rankingController.js
│   │   ├── universityController.js
│   │   ├── admissionsController.js
│   │   ├── mediaController.js
│   │   ├── presidentController.js
│   │   ├── homeController.js
│   │   ├── settingsController.js
│   │   ├── adminController.js
│   │   ├── studentController.js
│   │   ├── doctorController.js
│   │   ├── contactController.js
│   │   ├── centerController.js   # 🆕
│   │   └── uploadController.js   # 🆕
│   └── app.js
├── .env
├── .gitignore
├── package.json
└── server.js
```

---

## 9. Environment Variables

```env
# Server
PORT=5000
NODE_ENV=development

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/sadat_university

# JWT
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d

# Client
CLIENT_URL=http://localhost:5173

# File Upload (Cloudinary)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# 🆕 Upload limits
MAX_UPLOAD_SIZE_MB=10
ALLOWED_UPLOAD_TYPES=image/jpeg,image/png,image/webp,application/pdf
```

---

## 🆕 10. File Uploads

The frontend requires a single shared upload endpoint (`POST /api/upload`) used across nearly every role: student/doctor avatars, doctor CVs, news images, and media gallery items.

### Flow
```
1. Client sends multipart/form-data with a `file` field to POST /api/upload
2. uploadMiddleware.js (Multer) parses the file in memory or temp disk
3. Controller validates file type/size against ALLOWED_UPLOAD_TYPES / MAX_UPLOAD_SIZE_MB
4. File is pushed to Cloudinary (or local /uploads storage in dev)
5. A row is inserted into the `uploads` table
6. The secure URL is returned to the client
7. Client then includes that URL in the relevant entity's create/update request
   (e.g. PUT /api/faculty/:id with { cv: "<returned_url>" })
```

### Example Controller Sketch
```js
// uploadController.js
const uploadFile = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file provided' });

  const result = await cloudinary.uploader.upload(req.file.path, {
    resource_type: req.file.mimetype === 'application/pdf' ? 'raw' : 'image',
  });

  await db.query(
    `INSERT INTO uploads (url, file_type, original_name, size_bytes, uploaded_by)
     VALUES ($1, $2, $3, $4, $5)`,
    [result.secure_url, req.file.mimetype === 'application/pdf' ? 'pdf' : 'image',
     req.file.originalname, req.file.size, req.user.id]
  );

  res.json({
    url: result.secure_url,
    fileType: req.file.mimetype === 'application/pdf' ? 'pdf' : 'image',
    originalName: req.file.originalname,
  });
};
```

This is a design sketch, not final implementation — error handling, virus scanning, and storage backend choice (Cloudinary vs. S3 vs. local disk) should be finalized with the team before building.

---

## 🆕 11. Notes & Open Decisions

Points raised by comparing this document against the frontend requirements PDF that need explicit decisions before/while implementing:

1. **Role value casing** — frontend code may use `'SUPER_ADMIN'` / `'admin'` literally; confirm whether backend should match those exact strings or normalize them (see warning in §3).
2. **`admissions` entity** — not mentioned anywhere in the frontend requirements PDF. Confirm whether it's actually used by the frontend before investing backend effort in it.
3. **College Admin scope on `PUT /colleges/:id`** — clarify exactly which fields of a college a College Admin may edit vs. Super Admin-only fields (e.g. can a College Admin change the college's `name`/`icon`, or only Dean section + nested entities?).
4. **Storage backend for uploads** — Cloudinary env vars exist but aren't mandatory; confirm whether local disk storage is acceptable for development/staging.
5. **`staff.college_id` vs `staff_colleges`** — decide whether the single FK on `staff` represents "primary/home college" alongside the many-to-many table, or should be dropped in favor of always using `staff_colleges`.
6. **Settings public/private split** — if sensitive settings get added later (e.g. API keys), split `settings` into public vs admin-only tables/endpoints rather than exposing the whole table.