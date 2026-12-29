const express = require('express');
const ctrl = require('../controllers/searchController');

const router = express.Router();

router.get('/', ctrl.searchProperties);
router.get('/facets', ctrl.getFacets);

module.exports = router;
