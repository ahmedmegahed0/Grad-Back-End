require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const errorHandler = require('./middleware/errorHandler');

// Swagger
const swaggerUi = require('swagger-ui-express');
const swaggerSpecs = require('./config/swagger');

// Routes
const authRoutes = require('./routes/authRoutes');
const collegeRoutes = require('./routes/collegeRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const programRoutes = require('./routes/programRoutes');
const facultyRoutes = require('./routes/facultyRoutes');
const newsRoutes = require('./routes/newsRoutes');
const rankingRoutes = require('./routes/rankingRoutes');
const universityRoutes = require('./routes/universityRoutes');
const admissionsRoutes = require('./routes/admissionsRoutes');
const mediaRoutes = require('./routes/mediaRoutes');
const presidentRoutes = require('./routes/presidentRoutes');
const homeRoutes = require('./routes/homeRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const adminRoutes = require('./routes/adminRoutes');
const studentRoutes = require('./routes/studentRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const contactRoutes = require('./routes/contactRoutes');
const centerRoutes = require('./routes/centerRoutes');
const uploadRoutes = require('./routes/uploadRoutes');

const app = express();

// ── Core Middleware ────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

// Security Headers (Helmet) with customized CSP for Swagger UI
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
      imgSrc: ["'self'", "data:", "https://cdnjs.cloudflare.com"],
      connectSrc: ["'self'"],
    },
  },
}));
app.use(morgan('dev'));

// ── Static uploads ─────────────────────────────────────────────
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ── Health check ───────────────────────────────────────────────
app.get('/api/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date() }));

// ── Swagger JSON endpoint ──────────────────────────────────────
app.get('/swagger-json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpecs);
});

// ── Swagger JSON endpoint for frontend ────────────────────────
app.get('/api/v1/docs-json', (req, res) => {
  res.json(swaggerSpecs);
});

// ── Swagger UI ─────────────────────────────────────────────────
const CSS_URL = "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui.min.css";
const JS_URL = "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-bundle.min.js";
const JS_PRESET_URL = "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-standalone-preset.min.js";

const BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';


// ── Serve swagger helper script ───────────────────────────────
app.use('/swagger-json-link.js', express.static(path.join(__dirname, 'swagger-json-link.js')));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs, {
  customCssUrl: CSS_URL,
  customJs: [JS_URL, JS_PRESET_URL, '/swagger-json-link.js'],
  customSiteTitle: "Sadat City University API Docs",
  swaggerOptions: {
    docExpansion: 'none',
    filter: true,
    displayRequestDuration: true,
  }
}));

// ── API Routes ─────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/colleges', collegeRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/programs', programRoutes);
app.use('/api/faculty', facultyRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/rankings', rankingRoutes);
app.use('/api/universities', universityRoutes);
app.use('/api/admissions', admissionsRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/president', presidentRoutes);
app.use('/api/home', homeRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/admins', adminRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/centers', centerRoutes);
app.use('/api/upload', uploadRoutes);

// ── 404 handler ────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ message: 'Route not found' }));

// ── Global error handler (must be last) ───────────────────────
app.use(errorHandler);

module.exports = app;