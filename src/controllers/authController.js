const User = require('../models/User');
const { ApiError, pick } = require('../common/utils/api');
const { signToken } = require('../common/middleware/auth');
const register = async (req, res) => {
  const { name, email, password } = req.body;
  if (typeof password !== 'string' || password.length < 8) throw new ApiError(400, 'Password must be at least 8 characters');
  const user = await User.create({ ...pick(req.body, ['interests']), name, email, password, role: 'user' });
  res.status(201).json({ token: signToken(user), user });
};
const login = async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string') throw new ApiError(400, 'Email and password are required');
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) throw new ApiError(401, 'Invalid credentials');
  res.json({ token: signToken(user), user });
};
const getMe = (req, res) => res.json(req.user);
const updateMe = async (req, res) => {
  const { password } = req.body;
  req.user.set(pick(req.body, ['name', 'interests']));
  if (password !== undefined) {
    if (typeof password !== 'string' || password.length < 8) throw new ApiError(400, 'Password must be at least 8 characters');
    req.user.password = password;
  }
  await req.user.save();
  res.json(req.user);
};
module.exports = { register, login, getMe, updateMe };
