const pool = require('../config/db');

const getAllProducts = async (req, res) => {
  try {
    const [products] = await pool.query(`
      SELECT 
        p.Product_ID,
        p.Product_Name,
        p.Price,
        p.Quantity_Available,
        p.Price * p.Quantity_Available AS Stock_Value,
        c.Category_Name,
        s.Supplier_Name,
        CASE 
          WHEN p.Quantity_Available < 10 THEN 'Low Stock'
          ELSE 'In Stock'
        END AS Stock_Status
      FROM Product p
      LEFT JOIN Category c ON p.Category_ID = c.Category_ID
      LEFT JOIN Supplier s ON p.Supplier_ID = s.Supplier_ID
      ORDER BY p.Product_ID DESC
    `);

    const formatted = products.map(p => ({
      ...p,
      Price: parseFloat(p.Price),
      Stock_Value: parseFloat(p.Stock_Value)
    }));

    res.json(formatted);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch products', error: error.message });
  }
};

const getProductById = async (req, res) => {
  try {
    const [products] = await pool.query(`
      SELECT 
        p.*,
        c.Category_Name,
        s.Supplier_Name
      FROM Product p
      LEFT JOIN Category c ON p.Category_ID = c.Category_ID
      LEFT JOIN Supplier s ON p.Supplier_ID = s.Supplier_ID
      WHERE p.Product_ID = ?
    `, [req.params.id]);

    if (products.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(products[0]);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch product', error: error.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const { Product_ID, Product_Name, Price, Quantity_Available, Category_ID, Supplier_ID } = req.body;

    if (!Product_ID || !Product_Name || !Price || Quantity_Available === undefined) {
      return res.status(400).json({ message: 'Product ID, name, price, and quantity are required' });
    }

    const [existing] = await pool.query('SELECT * FROM Product WHERE Product_ID = ?', [Product_ID]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Product ID already exists' });
    }

    await pool.query(
      'INSERT INTO Product (Product_ID, Product_Name, Price, Quantity_Available, Category_ID, Supplier_ID) VALUES (?, ?, ?, ?, ?, ?)',
      [Product_ID, Price, Quantity_Available, Category_ID || null, Supplier_ID || null]
    );

    res.status(201).json({
      message: 'Product created successfully',
      product: { Product_ID, Product_Name, Price, Quantity_Available, Category_ID, Supplier_ID }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create product', error: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { Product_Name, Price, Quantity_Available, Category_ID, Supplier_ID } = req.body;

    const [result] = await pool.query(
      'UPDATE Product SET Product_Name = ?, Price = ?, Quantity_Available = ?, Category_ID = ?, Supplier_ID = ? WHERE Product_ID = ?',
      [Product_Name, Price, Quantity_Available, Category_ID, Supplier_ID, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ message: 'Product updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update product', error: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM Product WHERE Product_ID = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete product', error: error.message });
  }
};

const getLowStockProducts = async (req, res) => {
  try {
    const [products] = await pool.query(`
      SELECT 
        p.Product_ID,
        p.Product_Name,
        p.Quantity_Available,
        c.Category_Name
      FROM Product p
      LEFT JOIN Category c ON p.Category_ID = c.Category_ID
      WHERE p.Quantity_Available < 10
      ORDER BY p.Quantity_Available ASC
    `);

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch low stock products', error: error.message });
  }
};

const getStockValue = async (req, res) => {
  try {
    const [result] = await pool.query('SELECT get_stock_value(?) AS Stock_Value', [req.params.id]);
    res.json({ Product_ID: req.params.id, Stock_Value: parseFloat(result[0].Stock_Value) });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get stock value', error: error.message });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getLowStockProducts,
  getStockValue
};
