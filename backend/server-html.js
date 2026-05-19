const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '..')));

// Database connection
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'Inventory_Control_System',
  waitForConnections: true,
  connectionLimit: 10,
});

// ==================== API ROUTES ====================

// Staff Login
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const [rows] = await pool.query('SELECT User_ID, Username, Role FROM User WHERE Username = ? AND Password = ?', [username, password]);
    if (rows.length > 0) {
      res.json({ status: 'success', message: 'Login successful', user: rows[0] });
    } else {
      res.json({ status: 'error', message: 'Invalid username or password' });
    }
  } catch (error) {
    res.json({ status: 'error', message: error.message });
  }
});

// Customer Login
app.post('/api/customer_login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (email === 'customer@test.com' && password === 'customer123') {
      res.json({ status: 'success', message: 'Login successful', customer: { customer_id: 1, name: 'Guest Customer', email } });
    } else {
      res.json({ status: 'error', message: 'Invalid email or password' });
    }
  } catch (error) {
    res.json({ status: 'error', message: error.message });
  }
});

// Get Products
app.get('/api/get_products', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT p.*, c.Category_Name, s.Supplier_Name
      FROM Product p
      LEFT JOIN Category c ON p.Category_ID = c.Category_ID
      LEFT JOIN Supplier s ON p.Supplier_ID = s.Supplier_ID
      ORDER BY p.Product_ID
    `);
    res.json(rows);
  } catch (error) {
    res.json({ status: 'error', message: error.message });
  }
});

// Get Orders
app.get('/api/get_orders', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT o.Order_ID, p.Product_Name, u.Username, o.Quantity_Ordered, o.Delivery_Date, o.Order_Status
      FROM Orders o
      LEFT JOIN Product p ON o.Product_ID = p.Product_ID
      LEFT JOIN User u ON o.User_ID = u.User_ID
      ORDER BY o.Order_ID DESC
    `);
    res.json(rows);
  } catch (error) {
    res.json({ status: 'error', message: error.message });
  }
});

// Get Suppliers
app.get('/api/get_suppliers', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM Supplier ORDER BY Supplier_ID');
    res.json(rows);
  } catch (error) {
    res.json({ status: 'error', message: error.message });
  }
});

// Get Stock
app.get('/api/get_stock', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT st.Stock_ID, st.Stock_In, st.Stock_Out, st.Date as Stock_Date, s.Supplier_Name
      FROM Stock st
      LEFT JOIN Supplier s ON st.Supplier_ID = s.Supplier_ID
      ORDER BY st.Stock_ID DESC
    `);
    res.json(rows);
  } catch (error) {
    res.json({ status: 'error', message: error.message });
  }
});

// Add Product
app.post('/api/add_product', async (req, res) => {
  try {
    const { Product_ID, Product_Name, Price, Quantity_Available, Category_ID, Supplier_ID } = req.body;
    if (!Product_ID || !Product_Name || !Price || Quantity_Available === undefined) {
      return res.json({ status: 'error', message: 'All fields are required' });
    }
    await pool.query(
      'INSERT INTO Product (Product_ID, Product_Name, Price, Quantity_Available, Category_ID, Supplier_ID) VALUES (?, ?, ?, ?, ?, ?)',
      [Product_ID, Product_Name, Price, Quantity_Available, Category_ID || null, Supplier_ID || null]
    );
    res.json({ status: 'success', message: 'Product added successfully' });
  } catch (error) {
    res.json({ status: 'error', message: error.message });
  }
});

// Place Order
app.post('/api/place_order', async (req, res) => {
  try {
    const { product_id, quantity } = req.body;
    const [product] = await pool.query('SELECT Quantity_Available, Price FROM Product WHERE Product_ID = ?', [product_id]);
    
    if (product.length === 0) {
      return res.json({ status: 'error', message: 'Product not found' });
    }
    if (quantity > product[0].Quantity_Available) {
      return res.json({ status: 'error', message: `Insufficient stock. Available: ${product[0].Quantity_Available}` });
    }

    const [maxOrder] = await pool.query('SELECT MAX(Order_ID) as max_id FROM Orders');
    const newOrderId = (maxOrder[0].max_id || 305) + 1;
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 7);

    await pool.query(
      'INSERT INTO Orders (Order_ID, Product_ID, User_ID, Quantity_Ordered, Delivery_Date, Order_Status) VALUES (?, ?, 1, ?, ?, ?)',
      [newOrderId, product_id, quantity, deliveryDate.toISOString().split('T')[0], 'Pending']
    );

    await pool.query('UPDATE Product SET Quantity_Available = Quantity_Available - ? WHERE Product_ID = ?', [quantity, product_id]);

    res.json({ status: 'success', message: `Order placed for ${quantity} units. Total: ₹${product[0].Price * quantity}`, order_id: newOrderId });
  } catch (error) {
    res.json({ status: 'error', message: error.message });
  }
});

// Get Customer Orders
app.get('/api/get_customer_orders', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT o.Order_ID, p.Product_Name, o.Quantity_Ordered as Quantity,
             (o.Quantity_Ordered * p.Price) as Total_Amount,
             o.Delivery_Date, o.Order_Status as Status
      FROM Orders o
      LEFT JOIN Product p ON o.Product_ID = p.Product_ID
      ORDER BY o.Order_ID DESC
    `);
    res.json(rows);
  } catch (error) {
    res.json({ status: 'error', message: error.message });
  }
});

// Chatbot Query
app.post('/api/chatbot_query', async (req, res) => {
  try {
    const { query } = req.body;
    const lowerQuery = (query || '').toLowerCase();
    let response = '';

    if (lowerQuery.includes('product')) {
      const [rows] = await pool.query('SELECT Product_Name, Price, Quantity_Available FROM Product LIMIT 5');
      response = "Here are our products:\n";
      rows.forEach(r => { response += `• ${r.Product_Name} - ₹${r.Price} (Stock: ${r.Quantity_Available})\n`; });
    } else if (lowerQuery.includes('stock')) {
      const [rows] = await pool.query("SELECT Product_Name, Quantity_Available FROM Product ORDER BY Quantity_Available ASC LIMIT 5");
      response = "Current stock levels:\n";
      rows.forEach(r => {
        const status = r.Quantity_Available < 10 ? '⚠️ LOW' : '✅ OK';
        response += `• ${r.Product_Name}: ${r.Quantity_Available} ${status}\n`;
      });
    } else if (lowerQuery.includes('order')) {
      const [rows] = await pool.query("SELECT Order_ID, Order_Status FROM Orders ORDER BY Order_ID DESC LIMIT 5");
      response = "Recent orders:\n";
      rows.forEach(r => { response += `• Order #${r.Order_ID}: ${r.Order_Status}\n`; });
    } else if (lowerQuery.includes('deliver')) {
      response = "Standard delivery takes 5-7 business days. You can track your order status in the Orders section.";
    } else {
      response = "I can help you with:\n• Products - Ask about our product catalog\n• Stock - Check inventory levels\n• Orders - Track your orders\n• Delivery - Delivery information\n\nWhat would you like to know?";
    }

    res.json({ status: 'success', response });
  } catch (error) {
    res.json({ status: 'error', message: error.message });
  }
});

// Serve index.html for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
