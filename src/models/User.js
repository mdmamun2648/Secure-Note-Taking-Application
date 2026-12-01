const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const normalizeInterests = (arr) =>
  [...new Set((arr || []).map((s) => String(s).trim().toLowerCase()).filter(Boolean))];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    interests: {
      type: [String],
      default: [],
      set: normalizeInterests,
      validate: [(v) => v.length <= 20, 'A maximum of 20 interests is allowed'],
    },
  },
  { timestamps: true }
);

/* ---------------- INDEXES ----------------
 * 1. email (unique)  -> login lookup + guarantees unique emails.
 * 2. interests       -> multikey index; supports the $match stage of the
 *                       "group by interests" aggregation (?interest=chess filter).
 * Everything else uses the default _id index:
 *   - GET user by id (profile / admin get)
 *   - admin list of users (sorted by _id desc, newest first, paginated)
 */
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ interests: 1 });

// Secure password hashing (bcrypt, cost 12). Runs on create and whenever password changes.
userSchema.pre('save', async function () {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 12);
  }
});

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
