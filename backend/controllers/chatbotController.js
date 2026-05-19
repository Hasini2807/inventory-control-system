const pool = require('../config/db');

const processQuery = async (req, res) => {
  try {
    const { query } = req.body;

    if (!query) {
      return res.status(400).json({ message: 'Query is required' });
    }

    const lowerQuery = query.toLowerCase();
    let queryType = 'default';

    if (lowerQuery.includes('stock') || lowerQuery.includes('quantity')) {
      queryType = 'Stock Query';
    } else if (lowerQuery.includes('order') || lowerQuery.includes('status')) {
      queryType = 'Order Status';
    } else if (lowerQuery.includes('product') || lowerQuery.includes('info')) {
      queryType = 'Product Info';
    } else if (lowerQuery.includes('login') || lowerQuery.includes('password')) {
      queryType = 'Login Issue';
    } else if (lowerQuery.includes('delivery') || lowerQuery.includes('ship')) {
      queryType = 'Delivery Info';
    } else if (lowerQuery.includes('hello') || lowerQuery.includes('hi') || lowerQuery.includes('hey')) {
      queryType = 'greeting';
    } else if (lowerQuery.includes('help')) {
      queryType = 'help';
    }

    let [templates] = await pool.query(
      'SELECT * FROM Chatbot_AI WHERE Query_Type = ?',
      [queryType]
    );

    if (templates.length === 0) {
      [templates] = await pool.query(
        "SELECT * FROM Chatbot_AI WHERE Query_Type = 'Stock Query'"
      );
    }

    let response = templates[0].Response_Template;

    if (lowerQuery.includes('stock') || lowerQuery.includes('quantity')) {
      const [products] = await pool.query('SELECT Product_Name, Quantity_Available FROM Product');
      if (products.length > 0) {
        const stockList = products.map(p => `${p.Product_Name}: ${p.Quantity_Available} units`).join(', ');
        response = `Current stock levels:\n${stockList}`;
      }
    } else if (lowerQuery.includes('order') || lowerQuery.includes('status')) {
      const [orders] = await pool.query(`
        SELECT o.Order_ID, p.Product_Name, o.Order_Status, o.Delivery_Date
        FROM Orders o
        LEFT JOIN Product p ON o.Product_ID = p.Product_ID
        ORDER BY o.Order_ID DESC
        LIMIT 5
      `);
      if (orders.length > 0) {
        const orderList = orders.map(o => `Order #${o.Order_ID} (${o.Product_Name}): ${o.Order_Status}`).join('\n');
        response = `Recent orders:\n${orderList}`;
      }
    } else if (lowerQuery.includes('product') || lowerQuery.includes('info')) {
      const [products] = await pool.query(`
        SELECT p.Product_Name, p.Price, c.Category_Name
        FROM Product p
        LEFT JOIN Category c ON p.Category_ID = c.Category_ID
        LIMIT 5
      `);
      if (products.length > 0) {
        const productList = products.map(p => `${p.Product_Name} - $${p.Price} (${p.Category_Name})`).join('\n');
        response = `Product catalog:\n${productList}`;
      }
    } else if (lowerQuery.includes('low') && lowerQuery.includes('stock')) {
      const [lowStock] = await pool.query(
        'SELECT Product_Name, Quantity_Available FROM Product WHERE Quantity_Available < 10'
      );
      if (lowStock.length > 0) {
        const list = lowStock.map(p => `${p.Product_Name}: ${p.Quantity_Available} units`).join(', ');
        response = `Low stock items: ${list}`;
      } else {
        response = 'All products have adequate stock levels.';
      }
    }

    res.json({
      chatbot: templates[0].Chatbot_Name,
      query_type: queryType,
      response: response,
      original_query: query
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to process query', error: error.message });
  }
};

const getAllTemplates = async (req, res) => {
  try {
    const [templates] = await pool.query('SELECT * FROM Chatbot_AI');
    res.json(templates);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch templates', error: error.message });
  }
};

const createTemplate = async (req, res) => {
  try {
    const { Chatbot_ID, Chatbot_Name, Query_Type, Response_Template } = req.body;

    if (!Chatbot_ID || !Chatbot_Name || !Query_Type || !Response_Template) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const [existing] = await pool.query('SELECT * FROM Chatbot_AI WHERE Chatbot_ID = ?', [Chatbot_ID]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Chatbot ID already exists' });
    }

    await pool.query(
      'INSERT INTO Chatbot_AI (Chatbot_ID, Chatbot_Name, Query_Type, Response_Template) VALUES (?, ?, ?, ?)',
      [Chatbot_ID, Chatbot_Name, Query_Type, Response_Template]
    );

    res.status(201).json({
      message: 'Template created successfully',
      template: { Chatbot_ID, Chatbot_Name, Query_Type, Response_Template }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create template', error: error.message });
  }
};

const updateTemplate = async (req, res) => {
  try {
    const { Chatbot_Name, Query_Type, Response_Template } = req.body;

    const [result] = await pool.query(
      'UPDATE Chatbot_AI SET Chatbot_Name = ?, Query_Type = ?, Response_Template = ? WHERE Chatbot_ID = ?',
      [Chatbot_Name, Query_Type, Response_Template, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Template not found' });
    }

    res.json({ message: 'Template updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update template', error: error.message });
  }
};

const deleteTemplate = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM Chatbot_AI WHERE Chatbot_ID = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Template not found' });
    }

    res.json({ message: 'Template deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete template', error: error.message });
  }
};

module.exports = {
  processQuery,
  getAllTemplates,
  createTemplate,
  updateTemplate,
  deleteTemplate
};
