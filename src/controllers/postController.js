const Post = require('../models/Post');
const User = require('../models/User');
const { ApiError, assertObjectId, getPagination, pageMeta, pick } = require('../common/utils/api');
const listPosts = async (req, res) => {
  const p = getPagination(req.query);
  const [data, total] = await Promise.all([Post.find().sort({ _id: -1 }).skip(p.skip).limit(p.limit).populate('author', 'name'), Post.estimatedDocumentCount()]);
  res.json({ data, ...pageMeta(p, total) });
};
const listPostsByUser = async (req, res) => {
  const userId = assertObjectId(req.params.userId); const p = getPagination(req.query);
  const [result] = await User.aggregate([{ $match: { _id: userId } }, { $lookup: { from: Post.collection.name, let: { uid: '$_id' }, pipeline: [
    { $match: { $expr: { $eq: ['$author', '$$uid'] } } }, { $sort: { _id: -1 } }, { $skip: p.skip }, { $limit: p.limit + 1 }, { $project: { author: 0, __v: 0 } },
  ], as: 'posts' } }, { $project: { _id: 1, name: 1, posts: 1 } }]);
  if (!result) throw new ApiError(404, 'User not found');
  res.json({ user: { _id: result._id, name: result.name }, data: result.posts.slice(0, p.limit), page: p.page, limit: p.limit, hasNextPage: result.posts.length > p.limit });
};
const createPost = async (req, res) => { const post = await Post.create({ ...pick(req.body, ['title', 'body']), author: req.user._id }); res.status(201).json(post); };
const deletePost = async (req, res) => { const post = await Post.findOneAndDelete({ _id: assertObjectId(req.params.id), author: req.user._id }); if (!post) throw new ApiError(404, 'Post not found'); res.status(204).end(); };
module.exports = { listPosts, listPostsByUser, createPost, deletePost };
