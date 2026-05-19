const pool = require('../config/db');

const getAllSuppliers = async (req, res) => {
  try {
    const [suppliers] = await pool.query(`
      SELECT 
        s.Supplier_ID,
        s.Supplier_Name,
        s.Contact_Number,
        s.Address,
        COUNT(p.Product_ID) AS Product_Count
      FROM Supplier s
      LEFT JOIN Product p ON s.Supplier_ID = p.Supplier_ID
      GROUP BY s.Supplier_ID, s.Supplier_Name, s.Contact_Number, s.Address
      ORDER BY s.Supplier_Name
    `);

    res.json(suppliers);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch suppliers', error: error.message });
  }
};

const getSupplierById = async (req, res) => {
  try {
    const [suppliers] = await pool.query(
      'SELECT * FROM Supplier WHERE Supplier_ID = ?',
      [req.params.id]
    );

    if (suppliers.length === 0) {
      return res.status(404).json({ message: 'Supplier not found' });
    }

    res.json(suppliers[0]);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch supplier', error: error.message });
  }
};

const createSupplier = async (req, res) => {
  try {
    const { Supplier_ID, Supplier_Name, Contact_Number, Address } = req.body;

    if (!Supplier_ID || !Supplier_Name || !Contact_Number || !Address) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const [existing] = await pool.query('SELECT * FROM Supplier WHERE Supplier_ID = ?', [Supplier_ID]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Supplier ID already exists' });
    }

    await pool.query(
      'INSERT INTO Supplier (Supplier_ID, Supplier_Name, Contact_Number, Address) VALUES (?, ?, ?, ?)',
      [Supplier_ID, Supplier_Name, Contact_Number, Address]
    );

    res.status(201).json({
      message: 'Supplier created successfully',
      supplier: { Supplier_ID, Supplier_Name, Contact_Number, Address }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create supplier', error: error.message });
  }
};

const updateSupplier = async (req, res) => {
  try {
    const { Supplier_Name, Contact_Number, Address } = req.body;

    const [result] = await pool.query(
      'UPDATE Supplier SET Supplier_Name = ?, Contact_Number = ?, Address = ? WHERE Supplier_ID = ?',
      [Supplier_Name, Contact_Number, Address, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Supplier not found' });
    }

    res.json({ message: 'Supplier updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update supplier', error: error.message });
  }
};

const deleteSupplier = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM Supplier WHERE Supplier_ID = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Supplier not found' });
    }

    res.json({ message: 'Supplier deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete supplier', error: error.message });
  }
};

module.exports = {
  getAllSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier,
  deleteSupplier
};
