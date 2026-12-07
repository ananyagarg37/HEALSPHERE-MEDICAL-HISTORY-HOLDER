import jwt from 'jsonwebtoken';

export function getJwtSecret() {
  return process.env.JWT_SECRET || 'healsphere_dev_jwt_secret_change_in_production_2026';
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Authentication required. Please sign in to access your medical vault.',
    });
  }

  const token = header.slice(7).trim();
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.userId = decoded.userId;
    next();
  } catch {
    return res.status(401).json({
      error: 'Session expired or invalid token. Please sign in again.',
    });
  }
}