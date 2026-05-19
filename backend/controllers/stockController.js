const pool = require('../config/db');

const getAllStock = async (req, res) => {
  try {
    const [stock] = await pool.query(`
      SELECT 
        st.Stock_ID,
        st.Stock_In,
        st.Stock_Out,
        st.Date,
        s.Supplier_Name
      FROM Stock st
      LEFT JOIN Supplier s ON st.Supplier_ID = s.Supplier_ID
      ORDER BY st.Date DESC
    `);

    res.json(stock);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch stock records', error: error.message });
  }
};

const getStockById = async (req, res) => {
  try {
    const [stock] = await pool.query(`
      SELECT 
        st.*,
        s.Supplier_Name
      FROM Stock st
      LEFT JOIN Supplier s ON st.Supplier_ID = s.Supplier_ID
      WHERE st.Stock_ID = ?
    `, [req.params.id]);

    if (stock.length === 0) {
      return res.status(404).json({ message: 'Stock record not found' });
    }

    res.json(stock[0]);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch stock record', error: error.message });
  }
};

const createStock = async (req, res) => {
  try {
    const { Stock_ID, Stock_In, Stock_Out, Date, Supplier_ID } = req.body;

    if (!Stock_ID || Stock_In === undefined || Stock_Out === undefined || !Date) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const [existing] = await pool.query('SELECT * FROM Stock WHERE Stock_ID = ?', [Stock_ID]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Stock ID already exists' });
    }

    await pool.query(
      'INSERT INTO Stock (Stock_ID, Stock_In, Stock_Out, Date, Supplier_ID) VALUES (?, ?, ?, ?, ?)',
      [Stock_ID, Stock_In, Stock_Out, Date, Supplier_ID || null]
    );

    res.status(201).json({
      message: 'Stock record created successfully',
      stock: { Stock_ID, Stock_In, Stock_Out, Date, Supplier_ID }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create stock record', error: error.message });
  }
};

const updateStock = async (req, res) => {
  try {
    const { Stock_In, Stock_Out, Date, Supplier_ID } = req.body;

    const [result] = await pool.query(
      'UPDATE Stock SET Stock_In = ?, Stock_Out = ?, Date = ?, Supplier_ID = ? WHERE Stock_ID = ?',
      [Stock_In, Stock_Out, Date, Supplier_ID, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Stock record not found' });
    }

    res.json({ message: 'Stock record updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update stock record', error: error.message });
  }
};

const updateStockWithProc = async (req, res) => {
  try {
    const { Product_ID, new_quantity } = req.body;

    const [result] = await pool.query('CALL update_stock(?, ?)', [Product_ID, new_quantity]);

    res.json({ message: result[0][0].Message });
  } catch (error) {
    if (error.sqlState === '45000') {
      return res.status(400).json({ message: error.sqlMessage });
    }
    res.status(500).json({ message: 'Failed to update stock', error: error.message });
  }
};

const deleteStock = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM Stock WHERE Stock_ID = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Stock record not found' });
    }

    res.json({ message: 'Stock record deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete stock record', error: error.message });
  }
};

const getStockSummary = async (req, res) => {
  try {
    const [summary] = await pool.query(`
      SELECT 
        s.Supplier_Name,
        SUM(st.Stock_In) AS Total_Stock_In,
        SUM(st.Stock_Out) AS Total_Stock_Out,
        SUM(st.Stock_In - st.Stock_Out) AS Net_Stock
      FROM Stock st
      LEFT JOIN Supplier s ON st.Supplier_ID = s.Supplier_ID
      GROUP BY s.Supplier_ID, s.Supplier_Name
    `);

    res.json(summary);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch stock summary', error: error.message });
  }
};

module.exports = {
  getAllStock,
  getStockById,
  createStock,
  updateStock,
  updateStockWithProc,
  deleteStock,
  getStockSummary
};
