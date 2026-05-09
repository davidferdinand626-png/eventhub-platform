const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const c = require('../controllers/notificationController');

router.get('/', authenticate, c.getNotifications);
router.put('/read-all', authenticate, c.markAllRead);
router.put('/:id/read', authenticate, c.markRead);

module.exports = router;
