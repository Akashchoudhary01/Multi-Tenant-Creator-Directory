const express = require('express');
const controller = require('../controllers/creator.controller');
const validate = require('../middleware/validate.middleware');
const authenticate = require('../middleware/auth.middleware');
const authorize = require('../middleware/rbac.middleware');
const {
  createCreator,
  updateCreator,
  idParam,
  listCreators,
  linkCreator,
} = require('../validations/creator.validation');

const router = express.Router();

router.use(authenticate);

// members: read-only. admin/owner: full write access. Enforced per-route below.
router.post('/', authorize('owner', 'admin'), validate(createCreator), controller.create);
router.get('/', validate(listCreators), controller.list);
router.get('/:id', validate(idParam), controller.getOne);
router.patch('/:id', authorize('owner', 'admin'), validate(updateCreator), controller.update);
router.delete('/:id', authorize('owner', 'admin'), validate(idParam), controller.remove);
router.post('/:id/link', authorize('owner', 'admin'), validate(linkCreator), controller.link);

module.exports = router;
