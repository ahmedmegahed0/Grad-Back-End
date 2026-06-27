-- ============================================================
-- Sadat City University — Database Initialisation (MySQL)
-- Run: mysql -u root -p sadat_university < init.sql
-- ============================================================

-- ============================================================
-- 1. colleges  (referenced by users.college_id — create first
--    with dean_id nullable; add FK after users table exists)
-- ============================================================
CREATE TABLE IF NOT EXISTS colleges (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(255) NOT NULL,
  name_ar     VARCHAR(255),
  slug        VARCHAR(255) UNIQUE NOT NULL,
  icon        TEXT,
  description TEXT,
  dean_id     INT,            -- FK added after users table
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 2. users
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(255) NOT NULL,
  email      VARCHAR(255) UNIQUE NOT NULL,
  password   TEXT NOT NULL,
  role       VARCHAR(50) NOT NULL CHECK (role IN ('student','doctor','college_admin','super_admin')),
  college_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (college_id) REFERENCES colleges(id) ON DELETE SET NULL
);

-- Add deferred FK from colleges.dean_id → users.id
ALTER TABLE colleges
  ADD CONSTRAINT fk_colleges_dean
  FOREIGN KEY (dean_id) REFERENCES users(id) ON DELETE SET NULL;

-- ============================================================
-- 3. departments
-- ============================================================
CREATE TABLE IF NOT EXISTS departments (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  college_id  INT NOT NULL,
  name        VARCHAR(255) NOT NULL,
  name_ar     VARCHAR(255),
  description TEXT,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (college_id) REFERENCES colleges(id) ON DELETE CASCADE
);

-- ============================================================
-- 4. programs
-- ============================================================
CREATE TABLE IF NOT EXISTS programs (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  college_id      INT NOT NULL,
  department_id   INT,
  name            VARCHAR(255) NOT NULL,
  name_ar         VARCHAR(255),
  type            VARCHAR(50),              -- e.g. 'bachelor', 'master', 'phd'
  duration_years  INT,
  description     TEXT,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (college_id) REFERENCES colleges(id) ON DELETE CASCADE,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
);

-- ============================================================
-- 5. staff
-- ============================================================
CREATE TABLE IF NOT EXISTS staff (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  user_id        INT UNIQUE,
  college_id     INT,
  title          VARCHAR(255),
  specialization VARCHAR(255),
  bio            TEXT,
  photo_url      TEXT,
  email          VARCHAR(255),
  cv_url         TEXT,                     -- link to uploaded CV PDF
  portfolio_url  TEXT,                     -- personal portfolio link
  office_hours   VARCHAR(255),            -- e.g. "Sun & Tue, 10am-12pm"
  position       VARCHAR(150),            -- e.g. "Department Head", "Lecturer"
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (college_id) REFERENCES colleges(id) ON DELETE SET NULL
);

-- staff_languages (many languages per doctor)
CREATE TABLE IF NOT EXISTS staff_languages (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  staff_id  INT NOT NULL,
  language  VARCHAR(50) NOT NULL,
  UNIQUE (staff_id, language),
  FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE CASCADE
);

-- staff_colleges (many-to-many staff <-> colleges)
CREATE TABLE IF NOT EXISTS staff_colleges (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  staff_id    INT NOT NULL,
  college_id  INT NOT NULL,
  UNIQUE (staff_id, college_id),
  FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE CASCADE,
  FOREIGN KEY (college_id) REFERENCES colleges(id) ON DELETE CASCADE
);

-- ============================================================
-- 6. news
-- ============================================================
CREATE TABLE IF NOT EXISTS news (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(500) NOT NULL,
  title_ar    VARCHAR(500),
  content     TEXT NOT NULL,
  content_ar  TEXT,
  image_url   TEXT,
  published_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_by  INT,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ============================================================
-- 7. universities
-- ============================================================
CREATE TABLE IF NOT EXISTS universities (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(255) NOT NULL,
  category    VARCHAR(100),
  country     VARCHAR(100),
  location    VARCHAR(255),              -- per frontend schema
  description TEXT,
  logo_url    TEXT,
  website     VARCHAR(500),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 8. rankings
-- ============================================================
CREATE TABLE IF NOT EXISTS rankings (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  title         VARCHAR(500) NOT NULL,
  slug          VARCHAR(500) UNIQUE NOT NULL,
  description   TEXT,
  year          INT,
  university_id INT,
  rank_value    INT,
  metrics_json  JSON,                    -- flexible field for specific metrics
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (university_id) REFERENCES universities(id) ON DELETE CASCADE
);

-- ============================================================
-- 9. admissions
-- ============================================================
CREATE TABLE IF NOT EXISTS admissions (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  title        VARCHAR(500) NOT NULL,
  content      TEXT,
  requirements TEXT,
  deadline     DATE,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 10. media
-- ============================================================
CREATE TABLE IF NOT EXISTS media (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  url         TEXT NOT NULL,
  type        VARCHAR(10) NOT NULL CHECK (type IN ('image','video')),
  caption     TEXT,
  uploaded_by INT,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ============================================================
-- 11. president
-- ============================================================
CREATE TABLE IF NOT EXISTS president (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  name      VARCHAR(255) NOT NULL,
  name_ar   VARCHAR(255),
  title     VARCHAR(255),
  bio       TEXT,
  bio_ar    TEXT,
  photo_url TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- 12. home_content
-- ============================================================
CREATE TABLE IF NOT EXISTS home_content (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  section     VARCHAR(100) UNIQUE NOT NULL,
  content_json JSON,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  updated_by  INT,
  FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ============================================================
-- 13. settings
-- ============================================================
CREATE TABLE IF NOT EXISTS settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  `key` VARCHAR(255) UNIQUE NOT NULL,
  value TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- 14. student_profiles
-- ============================================================
CREATE TABLE IF NOT EXISTS student_profiles (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  user_id           INT UNIQUE NOT NULL,
  college_id        INT,
  student_id        VARCHAR(100) UNIQUE,
  major             VARCHAR(150),            -- e.g. "Computer Science"
  enrollment_year   INT,                     -- e.g. 2024
  year_level        INT,
  gpa               DECIMAL(4,2),
  completed_credits INT,                     -- per frontend spec
  phone             VARCHAR(50),
  address           TEXT,
  photo_url         TEXT,
  updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (college_id) REFERENCES colleges(id) ON DELETE SET NULL
);

-- ============================================================
-- 15. contact_messages
-- ============================================================
CREATE TABLE IF NOT EXISTS contact_messages (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(255) NOT NULL,
  email      VARCHAR(255) NOT NULL,
  subject    VARCHAR(500),
  message    TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 16. centers
-- ============================================================
CREATE TABLE IF NOT EXISTS centers (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(200) NOT NULL,
  name_ar     VARCHAR(200),
  description TEXT,
  image_url   TEXT,
  status      VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_by  INT,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ============================================================
-- 17. dean_sections
-- ============================================================
CREATE TABLE IF NOT EXISTS dean_sections (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  college_id   INT UNIQUE NOT NULL,
  dean_name    VARCHAR(150) NOT NULL,
  dean_name_ar VARCHAR(150),
  message      TEXT,
  message_ar   TEXT,
  photo_url    TEXT,
  updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (college_id) REFERENCES colleges(id) ON DELETE CASCADE
);

-- ============================================================
-- 18. uploads
-- ============================================================
CREATE TABLE IF NOT EXISTS uploads (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  url           TEXT NOT NULL,
  file_type     VARCHAR(20) CHECK (file_type IN ('image', 'pdf')),
  original_name VARCHAR(255),
  size_bytes    INT,
  uploaded_by   INT,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ============================================================
-- Indexes for performance
-- ============================================================
CREATE INDEX idx_users_email      ON users(email);
CREATE INDEX idx_users_role       ON users(role);
CREATE INDEX idx_news_published   ON news(published_at);
CREATE INDEX idx_rankings_slug    ON rankings(slug);
CREATE INDEX idx_departments_col  ON departments(college_id);
CREATE INDEX idx_programs_col     ON programs(college_id);
CREATE INDEX idx_staff_col        ON staff(college_id);
CREATE INDEX idx_centers_status   ON centers(status);
CREATE INDEX idx_staff_langs_sid  ON staff_languages(staff_id);
CREATE INDEX idx_staff_cols_sid   ON staff_colleges(staff_id);

-- ============================================================
-- Seed default settings
-- ============================================================
INSERT IGNORE INTO settings (\`key\`, value) VALUES
  ('site_name',          'Sadat City University'),
  ('site_name_ar',       'جامعة مدينة السادات'),
  ('contact_email',      'info@scuegypt.edu.eg'),
  ('contact_phone',      '+20 48 2605459'),
  ('site_description',   'Official portal of Sadat City University'),
  ('social_facebook',    ''),
  ('social_twitter',     ''),
  ('social_instagram',   ''),
  ('social_linkedin',    ''),
  ('social_youtube',     '');
