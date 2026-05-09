const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const c = require('../controllers/userController');

router.get('/me', authenticate, c.getMe);
router.put('/me', authenticate, c.updateMe);
router.put('/me/interests', authenticate, c.updateInterests);
router.put('/me/location', authenticate, c.updateLocation);
router.put('/me/host-mode', authenticate, c.updateHostMode);
router.put('/me/fcm-token', authenticate, c.updateFcmToken);

router.get('/:username/profile', authenticate, c.getProfile);
router.post('/:id/follow', authenticate, c.followUser);
router.delete('/:id/follow', authenticate, c.unfollowUser);
router.get('/:id/following', authenticate, c.getFollowing);

module.exports = router;
