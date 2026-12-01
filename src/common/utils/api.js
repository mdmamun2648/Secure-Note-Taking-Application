const mongoose = require('mongoose');
class ApiError extends Error { constructor(status, message) { super(message); this.status = status; this.name = 'ApiError'; } }
const asyncHandler = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
const assertObjectId = (id) => { if (!mongoose.isValidObjectId(id)) throw new ApiError(400, 'Invalid id'); return new mongoose.Types.ObjectId(id); };
const getPagination = (query) => { const page = Math.max(parseInt(query.page, 10) || 1, 1); const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 100); return { page, limit, skip: (page - 1) * limit }; };
const pageMeta = ({ page, limit }, total) => ({ page, limit, total, totalPages: Math.ceil(total / limit) });
const pick = (source, keys) => keys.reduce((result, key) => { if (source[key] !== undefined) result[key] = source[key]; return result; }, {});
module.exports = { ApiError, asyncHandler, assertObjectId, getPagination, pageMeta, pick };
