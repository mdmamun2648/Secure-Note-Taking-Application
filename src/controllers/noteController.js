const Note = require('../models/Note');
const { ApiError, assertObjectId, getPagination, pageMeta, pick } = require('../common/utils/api');
const createNote = async (req, res) => { const note = await Note.create({ ...pick(req.body, ['title', 'content']), owner: req.user._id }); res.status(201).json(note); };
const listMyNotes = async (req, res) => {
  const p = getPagination(req.query); const filter = { owner: req.user._id };
  const [data, total] = await Promise.all([Note.find(filter).sort({ _id: -1 }).skip(p.skip).limit(p.limit), Note.countDocuments(filter)]);
  res.json({ data, ...pageMeta(p, total) });
};
const listAllNotes = async (req, res) => {
  const p = getPagination(req.query); const filter = req.query.owner ? { owner: assertObjectId(req.query.owner) } : {};
  const [data, total] = await Promise.all([Note.find(filter).sort({ _id: -1 }).skip(p.skip).limit(p.limit).populate('owner', 'name email'), Note.countDocuments(filter)]);
  res.json({ data, ...pageMeta(p, total) });
};
const getNote = async (req, res) => {
  const note = await Note.findById(assertObjectId(req.params.id));
  if (!note || (req.user.role !== 'admin' && !note.owner.equals(req.user._id))) throw new ApiError(404, 'Note not found');
  res.json(note);
};
const updateNote = async (req, res) => {
  const note = await Note.findOneAndUpdate({ _id: assertObjectId(req.params.id), owner: req.user._id }, { $set: pick(req.body, ['title', 'content']) }, { new: true, runValidators: true });
  if (!note) throw new ApiError(404, 'Note not found'); res.json(note);
};
const deleteNote = async (req, res) => { const note = await Note.findOneAndDelete({ _id: assertObjectId(req.params.id), owner: req.user._id }); if (!note) throw new ApiError(404, 'Note not found'); res.status(204).end(); };
module.exports = { createNote, listMyNotes, listAllNotes, getNote, updateNote, deleteNote };
