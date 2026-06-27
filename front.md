# Backend Documentation & Requirements

---

# 1. Overview

This document outlines the detailed requirements, data models, user roles, and access controls implemented in the frontend application.

The backend team should use this as a blueprint to build the corresponding APIs and database schemas to replace the current frontend mock data.

---

# 2. User Roles & Permissions

The system has four distinct user roles, each with specific access privileges and dashboards.

---

## 2.1 Super Admin

```js
role: "SUPER_ADMIN"
```

### Access Level

Global control over the entire platform.

### Dashboard Path

```text
/dashboard/super-admin/*
```

### Detailed Capabilities

#### Home Management

Update:

* Hero section content
* About Us section
* Statistics

  * Number of students
  * Faculties
  * Programs
  * Other key metrics

#### News Management

Full CRUD operations on news articles.

Each article contains:

* Title
* Content
* Image
* Publication Date

#### President Management

Manage:

* President Name
* Official Message
* Profile Image

#### Colleges Management

Manage colleges:

* Add College
* Edit College
* Delete College

College fields:

* English Name
* Arabic Name
* Icon / Logo

#### Universities Management

Manage related universities:

* Add
* Edit
* Delete

Fields:

* Name
* Location
* Logo

#### Rankings Management

Manage university rankings:

* Add ranking achievement
* Edit ranking achievement
* Delete ranking achievement

Fields:

* Title
* Metrics
* Ranking Data

#### Media Management

Manage gallery items:

* Upload Media
* Delete Media

Supported:

* Images
* Videos

Fields:

* Media Type
* URL
* Description

#### Admin Management

Create and manage College Admin accounts.

Capabilities:

* Create Admin
* Update Admin
* Delete Admin

Assign:

```js
collegeId
```

Only Super Admin can create admins.

#### Settings Management

Manage:

* Site Name
* Contact Email
* Phone Numbers
* Social Links

#### Centers Management

Manage university centers:

* Create
* Read
* Update
* Delete

Toggle status:

```text
active
inactive
```

---

## 2.2 College Admin

```js
role: "admin"
```

### Access Level

Restricted to one college.

### Dashboard Path

```text
/dashboard/college-admin/*
```

### Detailed Capabilities

#### Overview

View statistics related to their college.

#### Departments Management

CRUD operations on departments.

Examples:

* Computer Science Department
* Information Systems Department

#### Programs Management

CRUD operations on academic programs.

Examples:

* Bachelor
* Master

Fields:

* Name
* Type

#### Staff Management

Manage faculty and staff.

Fields include:

* Name
* Position
* Contact Details

#### Dean Section Management

Manage:

* Dean Name
* Dean Image
* Welcome Message

---

## 2.3 Doctor / Faculty

```js
role: "doctor"
```

### Access Level

Faculty profile management.

### Dashboard Path

```text
/doctor/dashboard
```

### Capabilities

#### Profile Viewing

View public profile.

#### Profile Editing

Update:

* Name
* Specialization
* Profile Image
* CV
* Portfolio URL
* Languages
* Affiliated Colleges
* Contact Information
* Office Hours

### Future Extensions

* Courses
* Schedules
* Grades

---

## 2.4 Student

```js
role: "student"
```

### Access Level

Student portal.

### Dashboard Paths

```text
/student/dashboard
/student/profile
```

### Capabilities

#### Profile Viewing

View:

* Personal Information
* GPA
* Completed Credits
* Major
* Enrollment Year

#### Profile Editing

Update:

* Phone Number
* University Email
* Profile Photo
* Password

### Future Extensions

* Registrations
* Grades
* Academic Schedule

---

# 3. Data Models & Schemas

---

## A. Authentication / Users

Authentication responses should return:

```json
{
  "token": "jwt-token",
  "user": {}
}
```

---

### Student Schema

```json
{
  "id": "st_12345",
  "name": "Ahmed Student",
  "email": "student@university.com",
  "phone": "+20 123 456 7890",
  "password": "(hashed)",
  "image": "https://url.to/image.jpg",
  "major": "Computer Science",
  "enrollmentYear": 2024,
  "role": "student"
}
```

---

### Doctor Schema

```json
{
  "id": "fac-1",
  "name": "Dr. Ahmed El-Sayed",
  "email": "doctor@test.com",
  "password": "(hashed)",
  "role": "doctor",
  "specialization": "Artificial Intelligence",
  "image": "https://url.to/image.jpg",
  "cv": "https://url.to/document.pdf",
  "portfolio": "https://myportfolio.com",
  "languages": [
    "Arabic",
    "English"
  ],
  "colleges": [
    "computer-science",
    "engineering"
  ]
}
```

---

### Admin / Super Admin Schema

```json
{
  "id": "admin_cs",
  "name": "CS Admin",
  "email": "cs@admin.com",
  "password": "(hashed)",
  "role": "admin",
  "collegeId": "computer-science"
}
```

Notes:

```text
collegeId = null for SUPER_ADMIN
```

---

## B. Global Data (Super Admin Controlled)

### News

```json
{
  "id": "",
  "title": "",
  "content": "",
  "image": "",
  "date": ""
}
```

### Media

```json
{
  "id": "",
  "type": "",
  "url": "",
  "description": ""
}
```

### President

```json
{
  "name": "",
  "message": "",
  "image": ""
}
```

### Settings

Site-wide settings:

* Site Name
* Contact Email
* Phone
* Social Links

### Universities

```json
{
  "id": "",
  "name": "",
  "location": "",
  "logo": ""
}
```

### Rankings

```json
{
  "slug": "",
  "title": "",
  "data": {}
}
```

### Centers

```json
{
  "id": "",
  "name": "",
  "description": "",
  "status": "active"
}
```

---

## C. College Data

All entities are linked using:

```text
college_id
```

---

### College Master Record

```json
{
  "id": "computer-science",
  "name": "Faculty of Computer Science & AI",
  "nameAr": "كلية الحاسبات والذكاء الاصطناعي",
  "icon": "computer"
}
```

---

### Departments

```json
{
  "id": "",
  "collegeId": "",
  "name": "",
  "description": ""
}
```

---

### Programs

```json
{
  "id": "",
  "collegeId": "",
  "name": "",
  "type": "bachelor"
}
```

---

### Staff

```json
{
  "id": "",
  "collegeId": "",
  "name": "",
  "position": ""
}
```

---

### Dean Section

```json
{
  "collegeId": "",
  "deanName": "",
  "message": "",
  "image": ""
}
```

---

# 4. Expected API Endpoints

---

## Authentication

### Login

```http
POST /api/auth/login
```

Body:

```json
{
  "email": "",
  "password": ""
}
```

Response:

```json
{
  "token": "",
  "user": {}
}
```

---

### Register

```http
POST /api/auth/register
```

Body:

```json
{
  "name": "",
  "email": "",
  "password": "",
  "college": ""
}
```

---

### Logout

```http
POST /api/auth/logout
```

---

### Current User

```http
GET /api/auth/me
```

---

### Contact Form

```http
POST /api/contact
```

Body:

```json
{
  "name": "",
  "email": "",
  "subject": "",
  "message": ""
}
```

---

## Global Data

Require:

```text
SUPER_ADMIN
```

for:

* POST
* PUT
* DELETE

Endpoints:

```http
GET/POST/PUT/DELETE /api/news
GET/POST/PUT/DELETE /api/media
GET/POST/PUT/DELETE /api/universities
GET/POST/PUT/DELETE /api/rankings
GET/POST/PUT/DELETE /api/centers
GET/PUT /api/settings
GET/PUT /api/president
GET/POST/PUT/DELETE /api/admins
```

---

## College Data

Require:

```text
College Admin (same college)
OR
Super Admin
```

Endpoints:

```http
GET /api/colleges
GET/PUT /api/colleges/:id

GET/POST/PUT/DELETE /api/colleges/:id/departments

GET/POST/PUT/DELETE /api/colleges/:id/programs

GET/POST/PUT/DELETE /api/colleges/:id/staff

GET/PUT /api/colleges/:id/dean
```

---

## Faculty

Public:

```http
GET /api/faculty
GET /api/faculty/:id
```

Protected:

```http
PUT /api/faculty/:id
```

Allowed:

* Owner Doctor
* Admin

---

## Students

Protected:

```http
GET /api/students/:id
PUT /api/students/:id
```

Allowed:

* Owner Student

---

## Uploads

```http
POST /api/upload
```

Accept:

```text
multipart/form-data
```

Supported:

* Images
* PDFs

Response:

```json
{
  "url": "https://..."
}
```

---

# 5. Backend Implementation Notes

## JWT Authentication

All protected routes must use JWT authentication.

---

## Role-Based Authorization

Rules:

* Students cannot access admin endpoints.
* College Admin of college A cannot modify college B.

---

## Data Hydration

Frontend contexts currently use mock data.

When APIs are completed:

* GlobalDataContext
* CollegeContext

should fetch data asynchronously using:

* fetch
* axios
