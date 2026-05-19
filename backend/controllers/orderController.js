const pool = require('../config/db');

const getAllOrders = async (req, res) => {
  try {
    const [orders] = await pool.query(`
      SELECT 
        o.Order_ID,
        o.Product_ID,
        p.Product_Name,
        o.User_ID,
        u.Username,
        o.Quantity_Ordered,
        o.Delivery_Date,
        o.Order_Status
      FROM Orders o
      LEFT JOIN Product p ON o.Product_ID = p.Product_ID
      LEFT JOIN User u ON o.User_ID = u.User_ID
      ORDER BY o.Order_ID DESC
    `);

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch orders', error: error.message });
  }
};

const getOrderById = async (req, res) => {
  try {
    const [orders] = await pool.query(`
      SELECT 
        o.*,
        p.Product_Name,
        u.Username
      FROM Orders o
      LEFT JOIN Product p ON o.Product_ID = p.Product_ID
      LEFT JOIN User u ON o.User_ID = u.User_ID
      WHERE o.Order_ID = ?
    `, [req.params.id]);

    if (orders.length === 0) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json(orders[0]);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch order', error: error.message });
  }
};

const createOrder = async (req, res) => {
  try {
    const { Order_ID, Product_ID, User_ID, Quantity_Ordered, Delivery_Date, Order_Status } = req.body;

    if (!Order_ID || !Product_ID || !User_ID || !Quantity_Ordered || !Delivery_Date) {
      return res.status(400).json({ message: 'All required fields must be provided' });
    }

    const [existing] = await pool.query('SELECT * FROM Orders WHERE Order_ID = ?', [Order_ID]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Order ID already exists' });
    }

    const [result] = await pool.query('CALL place_order(?, ?)', [Product_ID, Quantity_Ordered]);

    const status = Order_Status || 'Pending';
    await pool.query(
      'INSERT INTO Orders (Order_ID, Product_ID, User_ID, Quantity_Ordered, Delivery_Date, Order_Status) VALUES (?, ?, ?, ?, ?, ?)',
      [Order_ID, Product_ID, User_ID, Quantity_Ordered, Delivery_Date, status]
    );

    res.status(201).json({
      message: result[0][0].Message || 'Order placed successfully',
      order: { Order_ID, Product_ID, User_ID, Quantity_Ordered, Delivery_Date, Order_Status: status }
    });
  } catch (error) {
    if (error.sqlState === '45000') {
      return res.status(400).json({ message: error.sqlMessage });
    }
    res.status(500).json({ message: 'Failed to create order', error: error.message });
  }
};

const createOrderWithProc = async (req, res) => {
  try {
    const { Order_ID, Product_ID, User_ID, Quantity_Ordered, Delivery_Date, Order_Status } = req.body;

    const [result] = await pool.query(
      'CALL insert_order(?, ?, ?, ?, ?, ?)',
      [Order_ID, Product_ID, User_ID, Quantity_Ordered, Delivery_Date, Order_Status || 'Pending']
    );

    res.status(201).json({
      message: result[0][0].Message,
      order: { Order_ID, Product_ID, User_ID, Quantity_Ordered, Delivery_Date, Order_Status: Order_Status || 'Pending' }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create order', error: error.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { Order_Status } = req.body;
    const validStatuses = ['Pending', 'Shipped', 'Delivered', 'Cancelled'];

    if (!validStatuses.includes(Order_Status)) {
      return res.status(400).json({ message: 'Invalid order status' });
    }

    const [result] = await pool.query(
      'UPDATE Orders SET Order_Status = ? WHERE Order_ID = ?',
      [Order_Status, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json({ message: 'Order status updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update order status', error: error.message });
  }
};

const deleteOrder = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM Orders WHERE Order_ID = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete order', error: error.message });
  }
};

const getOrdersByStatus = async (req, res) => {
  try {
    const [orders] = await pool.query(`
      SELECT 
        o.Order_ID,
        p.Product_Name,
        u.Username,
        o.Quantity_Ordered,
        o.Delivery_Date,
        o.Order_Status
      FROM Orders o
      LEFT JOIN Product p ON o.Product_ID = p.Product_ID
      LEFT JOIN User u ON o.User_ID = u.User_ID
      WHERE o.Order_Status = ?
      ORDER BY o.Delivery_Date
    `, [req.params.status]);

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch orders', error: error.message });
  }
};

module.exports = {
  getAllOrders,
  getOrderById,
  createOrder,
  createOrderWithProc,
  updateOrderStatus,
  deleteOrder,
  getOrdersByStatus
};
