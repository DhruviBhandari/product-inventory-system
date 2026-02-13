const express = require("express");
const router = express.Router();
const productRoute = require('./products/route');

router.use('/api/v1', productRoute);

module.exports = router;