const pool = require('../config/db');

const getAllCategories = async (req, res) => {
  try {
    const [categories] = await pool.query(`
      SELECT 
        c.Category_ID,
        c.Category_Name,
        COUNT(p.Product_ID) AS Product_Count
      FROM Category c
      LEFT JOIN Product p ON c.Category_ID = p.Category_ID
      GROUP BY c.Category_ID, c.Category_Name
      ORDER BY c.Category_Name
    `);

    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch categories', error: error.message });
  }
};

const getCategoryById = async (req, res) => {
  try {
    const [categories] = await pool.query(
      'SELECT * FROM Category WHERE Category_ID = ?',
      [req.params.id]
    );

    if (categories.length === 0) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.json(categories[0]);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch category', error: error.message });
  }
};

const createCategory = async (req, res) => {
  try {
    const { Category_ID, Category_Name } = req.body;

    if (!Category_ID || !Category_Name) {
      return res.status(400).json({ message: 'Category ID and name are required' });
    }

    const [existing] = await pool.query('SELECT * FROM Category WHERE Category_ID = ?', [Category_ID]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Category ID already exists' });
    }

    await pool.query(
      'INSERT INTO Category (Category_ID, Category_Name) VALUES (?, ?)',
      [Category_ID, Category_Name]
    );

    res.status(201).json({
      message: 'Category created successfully',
      category: { Category_ID, Category_Name }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create category', error: error.message });
  }
};

const updateCategory = async (req, res) => {
  try {
    const { Category_Name } = req.body;

    const [result] = await pool.query(
      'UPDATE Category SET Category_Name = ? WHERE Category_ID = ?',
      [Category_Name, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.json({ message: 'Category updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update category', error: error.message });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM Category WHERE Category_ID = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete category', error: error.message });
  }
};

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
};
