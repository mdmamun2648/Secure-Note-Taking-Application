const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    content: { type: String, default: '', maxlength: 10000 },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

/* ---------------- INDEXES ----------------
 * { owner: 1, _id: -1 }
 *   -> "my notes" list (filter by owner, newest first, paginated)
 *   -> admin "notes of user X" filter
 *   -> cascade delete of a user's notes
 * Everything else uses the default _id index:
 *   - GET/PATCH/DELETE a single note by id
 *   - admin "all notes" list (sorted by _id desc)
 */
noteSchema.index({ owner: 1, _id: -1 });

module.exports = mongoose.model('Note', noteSchema);
