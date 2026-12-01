const jwt = require('jsonwebtoken');
const User = require('../../models/User');
const { ApiError, asyncHandler } = require('../utils/api');
const authenticate = asyncHandler(async (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new ApiError(401, 'Authentication required');
  let payload;
  try { payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }); }
  catch { throw new ApiError(401, 'Invalid or expired token'); }
  const user = await User.findById(payload.sub);
  if (!user) throw new ApiError(401, 'User no longer exists');
  req.user = user;
  next();
});
const requireRole = (...roles) => (req, _res, next) => roles.includes(req.user.role) ? next() : next(new ApiError(403, 'Forbidden'));
const signToken = (user) => jwt.sign({ role: user.role }, process.env.JWT_SECRET, { subject: String(user._id), expiresIn: process.env.JWT_EXPIRES_IN || '1h', algorithm: 'HS256' });
module.exports = { authenticate, requireRole, signToken };
