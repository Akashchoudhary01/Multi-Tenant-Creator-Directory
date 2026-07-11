const express = require('express');
const controller = require('../controllers/user.controller');
const validate = require('../middleware/validate.middleware');
const authenticate = require('../middleware/auth.middleware');
const authorize = require('../middleware/rbac.middleware');
const { createUser, updateUser, idParam, listUsers } = require('../validations/user.validation');

const router = express.Router();

router.use(authenticate);

router.post('/', authorize('owner', 'admin'), validate(createUser), controller.create);
router.get('/', validate(listUsers), controller.list);
router.get('/:id', validate(idParam), controller.getOne);
router.patch('/:id', authorize('owner', 'admin'), validate(updateUser), controller.update);
router.delete('/:id', authorize('owner', 'admin'), validate(idParam), controller.remove);

module.exports = router;
