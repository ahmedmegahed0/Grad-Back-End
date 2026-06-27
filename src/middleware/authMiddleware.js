const jwt = require('jsonwebtoken');

/**
 * protect — verify Bearer JWT and attach decoded payload to req.user
 */
const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Reverse map for internal backend checks
    if (decoded.role === 'SUPER_ADMIN') decoded.role = 'super_admin';
    if (decoded.role === 'admin') decoded.role = 'college_admin';
    
    req.user = decoded; // { id, email, role, college_id }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Not authorized, token invalid or expired' });
  }
};

/**
 * authorize — factory that returns middleware checking req.user.role
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Forbidden: requires one of [${roles.join(', ')}] role`,
      });
    }
    next();
  };
};

/**
 * restrictToOwnCollege — ensures college_admin can only mutate resources
 * belonging to their own college_id. super_admin bypasses this check.
 * @param {Function} getCollegeIdFromRequest - extracts target college_id from req
 */
const restrictToOwnCollege = (getCollegeIdFromRequest) => (req, res, next) => {
  if (req.user.role === 'super_admin') return next();
  const targetCollegeId = getCollegeIdFromRequest(req);
  if (req.user.role === 'college_admin' && req.user.college_id !== targetCollegeId) {
    return res.status(403).json({ message: 'Forbidden: not your college' });
  }
  next();
};

/**
 * restrictToOwner — ensures that only the resource owner (or admins) can modify it.
 * @param {Function} getOwnerUserId - extracts the owner's user_id from req
 */
const restrictToOwner = (getOwnerUserId) => (req, res, next) => {
  if (['super_admin', 'college_admin'].includes(req.user.role)) return next();
  const ownerUserId = getOwnerUserId(req);
  if (req.user.id !== ownerUserId) {
    return res.status(403).json({ message: 'Forbidden: not your resource' });
  }
  next();
};

module.exports = { protect, authorize, restrictToOwnCollege, restrictToOwner };
