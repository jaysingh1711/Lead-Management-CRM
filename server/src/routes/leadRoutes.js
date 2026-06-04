const express = require('express');
const router = express.Router();
const {
  createLead,
  getAllLeads,
  getLeadStats,
  updateLead,
  deleteLead
} = require('../controllers/leadController');

// Define API routes
router.post('/', createLead);
router.get('/', getAllLeads);
router.get('/stats', getLeadStats);
router.put('/:id', updateLead);
router.delete('/:id', deleteLead);

module.exports = router;
