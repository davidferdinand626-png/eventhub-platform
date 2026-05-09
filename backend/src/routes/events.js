const router = require('express').Router();
const { authenticate, requireHost } = require('../middleware/auth');
const c = require('../controllers/eventController');

// Public / auth-optional feeds
router.get('/', authenticate, c.getFeed);
router.get('/now', c.getRightNow);
router.get('/map', c.getMapEvents);
router.get('/search', c.searchEvents);
router.get('/host/:userId', c.getHostEvents);
router.get('/:id', authenticate, c.getEvent);

// Authenticated
router.post('/upload-url', authenticate, c.getUploadUrl);
router.post('/', authenticate, requireHost, c.createEvent);
router.put('/:id', authenticate, requireHost, c.updateEvent);
router.delete('/:id', authenticate, requireHost, c.deleteEvent);

router.post('/:id/rsvp', authenticate, c.rsvpEvent);
router.delete('/:id/rsvp', authenticate, c.removeRsvp);
router.get('/:id/rsvps', authenticate, c.getRsvps);

router.post('/:id/attend', authenticate, c.confirmAttendance);

module.exports = router;
