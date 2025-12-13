const express = require('express');
const {
  getCompleteHierarchy,
  getLeaguesByTier,
  getLeaguesByProvince,
  getProvincialStructure
} = require('../controllers/hierarchyController');

const router = express.Router();

// Cache middleware for hierarchy endpoints (1 hour TTL)
const cacheMiddleware = (req, res, next) => {
  // Set cache headers for 1 hour
  res.set('Cache-Control', 'public, max-age=3600');
  next();
};

// Public routes with caching
router.get('/', cacheMiddleware, getCompleteHierarchy);
router.get('/tier/:tier', cacheMiddleware, getLeaguesByTier);
router.get('/province/:province', cacheMiddleware, getLeaguesByProvince);
router.get('/provincial-structure/:province', cacheMiddleware, getProvincialStructure);

module.exports = router;
