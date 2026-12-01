const User = require('../models/User');
const Note = require('../models/Note');
const Post = require('../models/Post');
const { ApiError, assertObjectId, getPagination, pageMeta, pick } = require('../common/utils/api');
const listUsers = async (req, res) => {
  const p = getPagination(req.query);
  const [data, total] = await Promise.all([User.find().sort({ _id: -1 }).skip(p.skip).limit(p.limit), User.estimatedDocumentCount()]);
  res.json({ data, ...pageMeta(p, total) });
};
const groupUsersByInterests = async (req, res) => {
  const p = getPagination(req.query);
  const interest = typeof req.query.interest === 'string' ? req.query.interest.trim().toLowerCase() : '';
  const pipeline = [];
  if (interest) pipeline.push({ $match: { interests: interest } });
  pipeline.push({ $unwind: '$interests' }, ...(interest ? [{ $match: { interests: interest } }] : []),
    { $group: { _id: '$interests', count: { $sum: 1 }, users: { $push: { _id: '$_id', name: '$name', email: '$email' } } } },
    { $sort: { _id: 1 } }, { $facet: { data: [{ $skip: p.skip }, { $limit: p.limit }, { $project: { _id: 0, interest: '$_id', count: 1, users: 1 } }], total: [{ $count: 'n' }] } });
  const [result] = await User.aggregate(pipeline);
  res.json({ data: result.data, ...pageMeta(p, result.total[0]?.n || 0) });
};
const createUser = async (req, res) => { const user = await User.create(pick(req.body, ['name', 'email', 'password', 'role', 'interests'])); res.status(201).json(user); };
const getUser = async (req, res) => { const user = await User.findById(assertObjectId(req.params.id)); if (!user) throw new ApiError(404, 'User not found'); res.json(user); };
const updateUser = async (req, res) => {
  const id = assertObjectId(req.params.id);
  if (String(id) === String(req.user._id) && req.body.role && req.body.role !== 'admin') throw new ApiError(400, 'You cannot remove your own admin role');
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, 'User not found');
  user.set(pick(req.body, ['name', 'email', 'role', 'interests']));
  if (req.body.password !== undefined) user.password = req.body.password;
  await user.save(); res.json(user);
};
const deleteUser = async (req, res) => {
  const id = assertObjectId(req.params.id);
  if (String(id) === String(req.user._id)) throw new ApiError(400, 'You cannot delete yourself');
  const user = await User.findByIdAndDelete(id);
  if (!user) throw new ApiError(404, 'User not found');
  await Promise.all([Note.deleteMany({ owner: id }), Post.deleteMany({ author: id })]);
  res.status(204).end();
};
module.exports = { listUsers, groupUsersByInterests, createUser, getUser, updateUser, deleteUser };
