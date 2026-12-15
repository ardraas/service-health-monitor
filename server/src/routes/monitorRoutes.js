const router = require('express').Router();
const c = require('../controllers/monitorController');
const { monitorRules, handleValidation } = require('../middleware/validate');

router.get('/', c.list);
router.post('/', monitorRules, handleValidation, c.create);
router.put('/:id', monitorRules, handleValidation, c.update);
router.delete('/:id', c.remove);

router.post('/:id/check', c.checkNow);
router.get('/:id/history', c.history);

module.exports = router;