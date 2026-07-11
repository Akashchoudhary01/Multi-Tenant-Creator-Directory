const express = require('express');
const controller = require('../controllers/agency.controller');
const validate = require('../middleware/validate.middleware');
const authenticate = require('../middleware/auth.middleware');
const authorize = require('../middleware/rbac.middleware');
const { createAgency, updateAgency } = require('../validations/agency.validation');

const router = express.Router();

// Public: register a brand-new tenant (agency) + its first owner user.
// This is the only endpoint that does NOT require the X-User-Id header.
router.post('/', validate(createAgency), controller.register);

// All routes below act on the CALLER'S OWN agency (derived from X-User-Id) - never by :id,
// so there is no way to address another tenant's agency record at all.
router.get('/me', authenticate, controller.getMe);
router.patch('/me', authenticate, authorize('owner', 'admin'), validate(updateAgency), controller.updateMe);
router.delete('/me', authenticate, authorize('owner'), controller.deleteMe);

module.exports = router;
