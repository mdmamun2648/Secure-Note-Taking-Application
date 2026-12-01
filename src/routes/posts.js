const router = require('express').Router();
const { authenticate } = require('../common/middleware/auth');
const { asyncHandler } = require('../common/utils/api');
const controller = require('../controllers/postController');
router.get('/', asyncHandler(controller.listPosts));
router.get('/by-user/:userId', asyncHandler(controller.listPostsByUser));
router.post('/', authenticate, asyncHandler(controller.createPost));
router.delete('/:id', authenticate, asyncHandler(controller.deletePost));
module.exports = router;
