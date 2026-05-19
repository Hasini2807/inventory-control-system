const express = require('express');
const router = express.Router();
const {
  getAllStock,
  getStockById,
  createStock,
  updateStock,
  updateStockWithProc,
  deleteStock,
  getStockSummary
} = require('../controllers/stockController');

router.get('/', getAllStock);
router.get('/summary', getStockSummary);
router.get('/:id', getStockById);
router.post('/', createStock);
router.post('/update-procedure', updateStockWithProc);
router.put('/:id', updateStock);
router.delete('/:id', deleteStock);

module.exports = router;
