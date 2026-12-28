
const router = require('express').Router();

const c = require('../controllers/complaint.Controller');

const {
    protect,
    adminOnly
} = require('../middleware/auth.Middleware');
console.log("Protect:", protect);
console.log("AdminOnly:", adminOnly);

// All routes require login
router.use(protect);

// Student routes
router.post('/', c.create);
router.get('/my', c.getMine);

// Admin routes
router.get('/stats', adminOnly, c.getStats);
router.get('/', adminOnly, c.getAll);

// Single complaint
router.get('/:id', c.getOne);

// Admin update
router.patch('/:id', adminOnly, c.update);

module.exports = router;
