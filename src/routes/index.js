const express = require('express');
const agencyRoutes = require('./agency.routes');
const userRoutes = require('./user.routes');
const creatorRoutes = require('./creator.routes');

const router = express.Router();

router.use('/agencies', agencyRoutes);
router.use('/users', userRoutes);
router.use('/creators', creatorRoutes);

module.exports = router;
