-- ===============================
-- DATABASE CREATION
-- ===============================
CREATE DATABASE IF NOT EXISTS Inventory_Control_System;
USE Inventory_Control_System;

-- ===============================
-- CATEGORY TABLE
-- ===============================
CREATE TABLE IF NOT EXISTS Category(
    Category_ID INT PRIMARY KEY,
    Category_Name VARCHAR(50) NOT NULL
);

-- ===============================
-- SUPPLIER TABLE
-- ===============================
CREATE TABLE IF NOT EXISTS Supplier(
    Supplier_ID INT PRIMARY KEY,
    Supplier_Name VARCHAR(50) NOT NULL,
    Contact_Number VARCHAR(15) NOT NULL,
    Address VARCHAR(100) NOT NULL
);

-- ===============================
-- USER TABLE
-- ===============================
CREATE TABLE IF NOT EXISTS User(
    User_ID INT PRIMARY KEY,
    Username VARCHAR(50) NOT NULL,
    Password VARCHAR(50) NOT NULL,
    Role VARCHAR(20) NOT NULL
);

-- ===============================
-- PRODUCT TABLE
-- ===============================
CREATE TABLE IF NOT EXISTS Product(
    Product_ID INT PRIMARY KEY,
    Product_Name VARCHAR(50) NOT NULL,
    Price DECIMAL(10,2) NOT NULL,
    Quantity_Available INT NOT NULL,
    Category_ID INT,
    Supplier_ID INT,
    FOREIGN KEY(Category_ID) REFERENCES Category(Category_ID),
    FOREIGN KEY(Supplier_ID) REFERENCES Supplier(Supplier_ID)
);

-- ===============================
-- STOCK TABLE
-- ===============================
CREATE TABLE IF NOT EXISTS Stock(
    Stock_ID INT PRIMARY KEY,
    Stock_In INT NOT NULL,
    Stock_Out INT NOT NULL,
    Date DATE NOT NULL,
    Supplier_ID INT,
    FOREIGN KEY(Supplier_ID) REFERENCES Supplier(Supplier_ID)
);

-- ===============================
-- ORDERS TABLE
-- ===============================
CREATE TABLE IF NOT EXISTS Orders(
    Order_ID INT PRIMARY KEY,
    Product_ID INT,
    User_ID INT,
    Quantity_Ordered INT NOT NULL,
    Delivery_Date DATE NOT NULL,
    Order_Status VARCHAR(20) NOT NULL,
    FOREIGN KEY(Product_ID) REFERENCES Product(Product_ID),
    FOREIGN KEY(User_ID) REFERENCES User(User_ID)
);

-- ===============================
-- CHATBOT TABLE
-- ===============================
CREATE TABLE IF NOT EXISTS Chatbot_AI(
    Chatbot_ID INT PRIMARY KEY,
    Chatbot_Name VARCHAR(50) NOT NULL,
    Query_Type VARCHAR(50) NOT NULL,
    Response_Template VARCHAR(100) NOT NULL
);

-- ===============================
-- CONSTRAINTS
-- ===============================
ALTER TABLE Product
ADD CONSTRAINT chk_price CHECK (Price > 0);

-- ===============================
-- INSERT DATA
-- ===============================

-- CATEGORY
INSERT IGNORE INTO Category VALUES
(1,'Electronics'),
(2,'Accessories'),
(3,'Office Supplies'),
(4,'Furniture'),
(5,'Stationery');

-- SUPPLIER
INSERT IGNORE INTO Supplier VALUES
(101,'TechWorld','9876543210','Hyderabad'),
(102,'GadgetHub','9123456780','Chennai'),
(103,'OfficeMart','9988776655','Bangalore'),
(104,'StationeryShop','9090909090','Mumbai'),
(105,'FurniHouse','9191919191','Delhi');

-- USER
INSERT IGNORE INTO User VALUES
(1,'Hasini','pass123','Admin'),
(2,'Ravi','ravi123','Manager'),
(3,'Sneha','sneha123','Staff'),
(4,'Amit','amit123','Staff'),
(5,'Divya','divya123','Manager');

-- PRODUCT
INSERT IGNORE INTO Product VALUES
(101,'Laptop',50000,10,1,101),
(102,'Mouse',500,50,2,102),
(103,'Chair',2000,20,3,103),
(104,'Notebook',100,100,4,104),
(105,'Printer',7000,5,5,105);

-- STOCK
INSERT IGNORE INTO Stock VALUES
(201,50,10,'2026-02-10',101),
(202,30,5,'2026-02-11',102),
(203,20,2,'2026-02-12',103),
(204,40,6,'2026-02-13',104),
(205,10,1,'2026-02-14',105);

-- ORDERS
INSERT IGNORE INTO Orders VALUES
(301,101,1,2,'2026-02-15','Delivered'),
(302,102,2,1,'2026-02-16','Pending'),
(303,103,3,3,'2026-02-17','Shipped'),
(304,104,4,5,'2026-02-18','Delivered'),
(305,105,5,1,'2026-02-19','Pending');

-- CHATBOT
INSERT IGNORE INTO Chatbot_AI VALUES
(1,'InventoryBot','Stock Query','Stock is available'),
(2,'OrderBot','Order Status','Order is shipped'),
(3,'SupportBot','Product Info','Product details sent'),
(4,'HelpBot','Login Issue','Reset password'),
(5,'AssistBot','Delivery Info','Delivery in 2 days');

-- ===============================
-- FUNCTIONS
-- ===============================

DELIMITER $$

CREATE FUNCTION IF NOT EXISTS get_stock_value(p_id INT)
RETURNS DECIMAL(12,2)
DETERMINISTIC
BEGIN
    DECLARE val DECIMAL(12,2);
    SELECT Price * Quantity_Available INTO val
    FROM Product WHERE Product_ID = p_id;
    RETURN val;
END$$

DELIMITER ;

DELIMITER $$

CREATE FUNCTION IF NOT EXISTS stock_status(qty INT)
RETURNS VARCHAR(20)
DETERMINISTIC
BEGIN
    IF qty < 10 THEN
        RETURN 'Low Stock';
    ELSE
        RETURN 'Adequate';
    END IF;
END$$

DELIMITER ;

DELIMITER $$

CREATE FUNCTION IF NOT EXISTS discounted_price(p_id INT)
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
    DECLARE disc DECIMAL(10,2);
    SELECT Price * 0.90 INTO disc
    FROM Product WHERE Product_ID = p_id;
    RETURN disc;
END$$

DELIMITER ;

-- ===============================
-- TRIGGER
-- ===============================

DROP TRIGGER IF EXISTS check_qty$$

DELIMITER $$

CREATE TRIGGER check_qty
BEFORE INSERT ON Product
FOR EACH ROW
BEGIN
    IF NEW.Quantity_Available < 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Invalid Quantity';
    END IF;
END$$

DELIMITER ;

-- ===============================
-- PROCEDURES
-- ===============================

DROP PROCEDURE IF EXISTS insert_order$$

DELIMITER $$

CREATE PROCEDURE insert_order(
    IN p_oid INT,
    IN p_pid INT,
    IN p_uid INT,
    IN p_qty INT,
    IN p_date DATE,
    IN p_status VARCHAR(20)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        SELECT 'Error: Duplicate Order ID or Constraint Violation' AS Message;
    END;

    INSERT INTO Orders
    VALUES (p_oid, p_pid, p_uid, p_qty, p_date, p_status);

    SELECT 'Order Inserted Successfully' AS Message;
END$$

DELIMITER ;

DROP PROCEDURE IF EXISTS update_stock$$

DELIMITER $$

CREATE PROCEDURE update_stock(
    IN p_id INT,
    IN new_qty INT
)
BEGIN
    DECLARE rows_affected INT DEFAULT 0;

    UPDATE Product
    SET Quantity_Available = new_qty
    WHERE Product_ID = p_id;

    SET rows_affected = ROW_COUNT();

    IF rows_affected = 0 THEN
        SELECT 'Error: Product not found' AS Message;
    ELSE
        SELECT 'Stock Updated Successfully' AS Message;
    END IF;
END$$

DELIMITER ;

DROP PROCEDURE IF EXISTS place_order$$

DELIMITER $$

CREATE PROCEDURE place_order(
    IN p_pid INT,
    IN p_qty INT
)
BEGIN
    DECLARE avail INT;

    SELECT Quantity_Available INTO avail
    FROM Product WHERE Product_ID = p_pid;

    IF p_qty > avail THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Insufficient Stock';
    ELSE
        SELECT CONCAT('Order placed for ', p_qty, ' units') AS Message;
    END IF;
END$$

DELIMITER ;

-- ===============================
-- SAMPLE QUERIES (FOR TESTING)
-- ===============================

-- Aggregate
SELECT COUNT(*) AS Total_Products FROM Product;
SELECT MAX(Price) AS Max_Price FROM Product;
SELECT AVG(Price) AS Avg_Price FROM Product;

-- Joins
SELECT p.Product_Name, c.Category_Name
FROM Product p JOIN Category c
ON p.Category_ID = c.Category_ID;

SELECT p.Product_Name, s.Supplier_Name
FROM Product p JOIN Supplier s
ON p.Supplier_ID = s.Supplier_ID;

-- Views
CREATE OR REPLACE VIEW product_view AS
SELECT Product_Name, Price FROM Product;

SELECT * FROM product_view;
