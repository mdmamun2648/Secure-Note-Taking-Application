const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    body: { type: String, default: '', maxlength: 10000 },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

/* ---------------- INDEXES ----------------
 * { author: 1, _id: -1 }
 *   -> the $lookup in "posts of a user" (equality on author + sort by _id desc + limit)
 *   -> cascade delete of a user's posts
 * Default _id index covers the public "all posts" list (sorted by _id desc).
 */
postSchema.index({ author: 1, _id: -1 });

module.exports = mongoose.model('Post', postSchema);
