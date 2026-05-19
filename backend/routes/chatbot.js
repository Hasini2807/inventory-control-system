const express = require('express');
const router = express.Router();
const {
  processQuery,
  getAllTemplates,
  createTemplate,
  updateTemplate,
  deleteTemplate
} = require('../controllers/chatbotController');

router.post('/query', processQuery);
router.get('/templates', getAllTemplates);
router.post('/templates', createTemplate);
router.put('/templates/:id', updateTemplate);
router.delete('/templates/:id', deleteTemplate);

module.exports = router;
