# Inventory Control System

A full-stack web application for managing inventory, built with React.js, Node.js/Express, and MySQL.

## Project Structure

```
inventory-control-system/
├── database/
│   └── schema.sql              # MySQL database schema, data, functions, triggers, procedures
├── backend/
│   ├── config/
│   │   └── db.js               # MySQL connection pool
│   ├── controllers/
│   │   ├── authController.js   # Login, profile, password change
│   │   ├── productController.js # Product CRUD + stock value function
│   │   ├── categoryController.js # Category CRUD
│   │   ├── supplierController.js # Supplier CRUD
│   │   ├── orderController.js  # Orders with stored procedures
│   │   ├── stockController.js  # Stock with update procedure
│   │   └── chatbotController.js # AI chatbot responses
│   ├── middleware/
│   │   └── authMiddleware.js   # JWT authentication + role authorization
│   ├── routes/
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── categories.js
│   │   ├── suppliers.js
│   │   ├── orders.js
│   │   ├── stock.js
│   │   └── chatbot.js
│   ├── .env.example            # Copy to .env and fill in locally
│   ├── package.json
│   └── server.js               # Express server entry point
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── Layout.jsx      # Dashboard layout with sidebar
│   │   ├── context/
│   │   │   └── AuthContext.jsx # Authentication context
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx   # Stats, charts, alerts
│   │   │   ├── Products.jsx
│   │   │   ├── Orders.jsx
│   │   │   ├── Stock.jsx
│   │   │   ├── Suppliers.jsx
│   │   │   ├── Categories.jsx
│   │   │   └── Chatbot.jsx
│   │   ├── services/
│   │   │   └── api.js          # Axios API calls
│   │   ├── App.jsx             # React Router setup
│   │   ├── main.jsx            # React entry point
│   │   └── index.css           # Tailwind CSS
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
└── README.md
```

## Features

### Authentication
- Login system with Admin, Manager, Staff roles
- JWT-based authentication
- Role-based access control

### Dashboard
- Total products, suppliers, orders statistics
- Stock value calculation (Price × Quantity)
- Low stock alerts (quantity < 10)
- Recent orders display
- Bar chart and pie chart visualizations

### Product Management
- Add / Update / Delete products
- Search and filter products
- Stock status badges (Low Stock / In Stock)
- Stock value display

### Category Management
- Add / View / Update / Delete categories
- Product count per category

### Supplier Management
- Add / Update / Delete suppliers
- Card-based UI with contact details

### Stock Management
- Track stock in and stock out transactions
- Update product quantity via stored procedure
- Stock summary by supplier
- Net change calculations

### Order Management
- Place orders with stock validation
- Update order status (Pending → Shipped → Delivered)
- Filter orders by status
- Order statistics dashboard

### Chatbot Module
- Predefined responses from Chatbot_AI table
- Handles queries about stock, orders, products
- Quick query buttons
- Live conversation interface

## Database Features

### Tables
- `Category` - Product categories
- `Supplier` - Supplier information
- `User` - System users with roles
- `Product` - Inventory items
- `Stock` - Stock transactions
- `Orders` - Customer orders
- `Chatbot_AI` - Chatbot response templates

### Functions
- `get_stock_value(p_id)` - Calculates Price × Quantity
- `stock_status(qty)` - Returns 'Low Stock' or 'Adequate'
- `discounted_price(p_id)` - Returns 10% discounted price

### Triggers
- `check_qty` - Validates Quantity_Available >= 0 before insert

### Stored Procedures
- `insert_order(...)` - Inserts order with error handling
- `update_stock(p_id, new_qty)` - Updates product stock quantity
- `place_order(p_pid, p_qty)` - Validates stock before placing order

### SQL Features Used
- Joins (INNER, LEFT)
- Aggregate functions (COUNT, MAX, AVG, SUM)
- Subqueries
- Views (`product_view`)
- Constraints (CHECK, FOREIGN KEY)

## Prerequisites

- Node.js (v18 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

## Installation & Setup

### Step 1: Set up MySQL Database

1. Start your MySQL server
2. Run the schema SQL file:

```bash
mysql -u root -p < database/schema.sql
```

Or open MySQL and run the commands from `database/schema.sql` manually.

### Step 2: Set up Backend

```bash
cd backend
npm install
```

Configure your database credentials locally — never commit them:

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=Inventory_Control_System
JWT_SECRET=your_generated_secret
```

Generate the JWT secret with `openssl rand -hex 32`. The server refuses to start if
`JWT_SECRET` is missing instead of silently falling back to a shared default.

Start the backend server:

```bash
npm run dev
```

The server will run on `http://localhost:5000`

### Step 3: Set up Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will run on `http://localhost:3000`

## Demo Credentials

| Username | Password   | Role    |
|----------|------------|---------|
| Hasini   | pass123    | Admin   |
| Ravi     | ravi123    | Manager |
| Sneha    | sneha123   | Staff   |
| Amit     | amit123    | Staff   |
| Divya    | divya123   | Manager |

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile (protected)
- `PUT /api/auth/change-password` - Change password (protected)

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `GET /api/products/low-stock` - Get low stock products
- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Categories
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

### Suppliers
- `GET /api/suppliers` - Get all suppliers
- `POST /api/suppliers` - Create supplier
- `PUT /api/suppliers/:id` - Update supplier
- `DELETE /api/suppliers/:id` - Delete supplier

### Orders
- `GET /api/orders` - Get all orders
- `GET /api/orders/status/:status` - Filter by status
- `POST /api/orders` - Create order
- `POST /api/orders/procedure` - Create via stored procedure
- `PUT /api/orders/:id/status` - Update order status
- `DELETE /api/orders/:id` - Delete order

### Stock
- `GET /api/stock` - Get all stock records
- `GET /api/stock/summary` - Get stock summary
- `POST /api/stock` - Create stock record
- `POST /api/stock/update-procedure` - Update via stored procedure
- `PUT /api/stock/:id` - Update stock record
- `DELETE /api/stock/:id` - Delete stock record

### Chatbot
- `POST /api/chatbot/query` - Process chatbot query
- `GET /api/chatbot/templates` - Get all templates
- `POST /api/chatbot/templates` - Create template
- `PUT /api/chatbot/templates/:id` - Update template
- `DELETE /api/chatbot/templates/:id` - Delete template

## Technologies Used

### Frontend
- React 18
- React Router DOM 6
- Axios
- Recharts (for charts)
- Tailwind CSS 3
- Vite

### Backend
- Node.js
- Express.js
- MySQL2
- JSON Web Tokens (JWT)

### Database
- MySQL 8
- Stored Procedures
- Triggers
- Functions
- Views

## Security notes

This is a coursework system, and two shortcuts are visible on purpose:

- **Passwords are stored in plain text** and compared directly in `authController.js`. A production
  version must hash them with bcrypt/Argon2 and migrate the seed accounts.
- The repository ships **no credentials**. `backend/.env` is ignored; use `backend/.env.example`.
  If an earlier commit exposed a local database password, rotate that password.

The JWT secret no longer has a code fallback: `backend/config/env.js` fails fast when
`JWT_SECRET` is unset, so signing and verification can never disagree.
