const express = require('express');
const router = express.Router();
const {
  getAllOrders,
  getOrderById,
  createOrder,
  createOrderWithProc,
  updateOrderStatus,
  deleteOrder,
  getOrdersByStatus
} = require('../controllers/orderController');

router.get('/', getAllOrders);
router.get('/status/:status', getOrdersByStatus);
router.get('/:id', getOrderById);
router.post('/', createOrder);
router.post('/procedure', createOrderWithProc);
router.put('/:id/status', updateOrderStatus);
router.put('/:id', updateOrderStatus);
router.delete('/:id', deleteOrder);

module.exports = router;
