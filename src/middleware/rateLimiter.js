const loginAttempts = new Map();

// Allow maximum 10 attempts per 15 minutes per IP
const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000;

const loginRateLimiter = (req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress;
  const now = Date.now();

  if (!loginAttempts.has(ip)) {
    loginAttempts.set(ip, []);
  }

  const attempts = loginAttempts.get(ip);
  // Remove attempts outside the window
  const recentAttempts = attempts.filter((timestamp) => now - timestamp < WINDOW_MS);

  if (recentAttempts.length >= MAX_ATTEMPTS) {
    return res.status(429).json({
      message: 'Too many login attempts from this IP, please try again after 15 minutes',
    });
  }

  recentAttempts.push(now);
  loginAttempts.set(ip, recentAttempts);

  next();
};

module.exports = { loginRateLimiter };
