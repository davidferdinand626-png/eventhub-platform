const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const c = require('../controllers/saveController');

router.get('/me/saved', authenticate, c.getSaved);
router.get('/me/attended', authenticate, c.getAttended);
router.post('/events/:id/save', authenticate, c.saveEvent);
router.delete('/events/:id/save', authenticate, c.unsaveEvent);
router.put('/events/:id/reminder', authenticate, c.toggleReminder);

module.exports = router;
