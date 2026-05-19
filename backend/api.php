<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$db_host = 'localhost';
$db_user = 'root';
$db_pass = '';
$db_name = 'Inventory_Control_System';

try {
    $conn = new mysqli($db_host, $db_user, $db_pass, $db_name);
    if ($conn->connect_error) {
        echo json_encode(['status' => 'error', 'message' => 'Database connection failed: ' . $conn->connect_error]);
        exit;
    }
    $conn->set_charset('utf8mb4');
} catch (Exception $e) {
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
    exit;
}

$action = $_GET['action'] ?? '';
$input = json_decode(file_get_contents('php://input'), true);

switch ($action) {

    // ==================== STAFF LOGIN ====================
    case 'login':
        $username = $input['username'] ?? '';
        $password = $input['password'] ?? '';
        $stmt = $conn->prepare("SELECT User_ID, Username, Role FROM User WHERE Username = ? AND Password = ?");
        $stmt->bind_param('ss', $username, $password);
        $stmt->execute();
        $result = $stmt->get_result();
        if ($row = $result->fetch_assoc()) {
            echo json_encode(['status' => 'success', 'message' => 'Login successful', 'user' => $row]);
        } else {
            echo json_encode(['status' => 'error', 'message' => 'Invalid username or password']);
        }
        $stmt->close();
        break;

    // ==================== CUSTOMER LOGIN ====================
    case 'customer_login':
        $email = $input['email'] ?? '';
        $password = $input['password'] ?? '';
        if ($email === 'customer@test.com' && $password === 'customer123') {
            echo json_encode([
                'status' => 'success',
                'message' => 'Login successful',
                'customer' => ['customer_id' => 1, 'name' => 'Guest Customer', 'email' => $email]
            ]);
        } else {
            echo json_encode(['status' => 'error', 'message' => 'Invalid email or password']);
        }
        break;

    // ==================== GET PRODUCTS ====================
    case 'get_products':
        $result = $conn->query("
            SELECT p.*, c.Category_Name, s.Supplier_Name
            FROM Product p
            LEFT JOIN Category c ON p.Category_ID = c.Category_ID
            LEFT JOIN Supplier s ON p.Supplier_ID = s.Supplier_ID
            ORDER BY p.Product_ID
        ");
        $products = [];
        while ($row = $result->fetch_assoc()) {
            $row['Price'] = floatval($row['Price']);
            $products[] = $row;
        }
        echo json_encode($products);
        break;

    // ==================== GET ORDERS ====================
    case 'get_orders':
        $result = $conn->query("
            SELECT o.Order_ID, p.Product_Name, u.Username, o.Quantity_Ordered, o.Delivery_Date, o.Order_Status
            FROM Orders o
            LEFT JOIN Product p ON o.Product_ID = p.Product_ID
            LEFT JOIN User u ON o.User_ID = u.User_ID
            ORDER BY o.Order_ID DESC
        ");
        $orders = [];
        while ($row = $result->fetch_assoc()) {
            $orders[] = $row;
        }
        echo json_encode($orders);
        break;

    // ==================== GET SUPPLIERS ====================
    case 'get_suppliers':
        $result = $conn->query("SELECT * FROM Supplier ORDER BY Supplier_ID");
        $suppliers = [];
        while ($row = $result->fetch_assoc()) {
            $suppliers[] = $row;
        }
        echo json_encode($suppliers);
        break;

    // ==================== GET STOCK ====================
    case 'get_stock':
        $result = $conn->query("
            SELECT st.Stock_ID, st.Stock_In, st.Stock_Out, st.Date as Stock_Date, s.Supplier_Name
            FROM Stock st
            LEFT JOIN Supplier s ON st.Supplier_ID = s.Supplier_ID
            ORDER BY st.Stock_ID DESC
        ");
        $stock = [];
        while ($row = $result->fetch_assoc()) {
            $stock[] = $row;
        }
        echo json_encode($stock);
        break;

    // ==================== ADD PRODUCT ====================
    case 'add_product':
        $pid = $input['Product_ID'] ?? '';
        $name = $input['Product_Name'] ?? '';
        $price = $input['Price'] ?? '';
        $qty = $input['Quantity_Available'] ?? '';
        $cat = $input['Category_ID'] ?? null;
        $sup = $input['Supplier_ID'] ?? null;

        if (!$pid || !$name || !$price || $qty === '') {
            echo json_encode(['status' => 'error', 'message' => 'All fields are required']);
            break;
        }

        $stmt = $conn->prepare("SELECT COUNT(*) as cnt FROM Product WHERE Product_ID = ?");
        $stmt->bind_param('i', $pid);
        $stmt->execute();
        $exists = $stmt->get_result()->fetch_assoc()['cnt'];
        $stmt->close();

        if ($exists > 0) {
            echo json_encode(['status' => 'error', 'message' => 'Product ID already exists']);
            break;
        }

        $stmt = $conn->prepare("INSERT INTO Product (Product_ID, Product_Name, Price, Quantity_Available, Category_ID, Supplier_ID) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->bind_param('isdiii', $pid, $name, $price, $qty, $cat, $sup);
        if ($stmt->execute()) {
            echo json_encode(['status' => 'success', 'message' => 'Product added successfully']);
        } else {
            echo json_encode(['status' => 'error', 'message' => 'Failed to add product: ' . $stmt->error]);
        }
        $stmt->close();
        break;

    // ==================== PLACE ORDER (Customer) ====================
    case 'place_order':
        if (!isset($input['product_id']) || !isset($input['quantity'])) {
            echo json_encode(['status' => 'error', 'message' => 'Product ID and quantity required']);
            break;
        }

        $product_id = (int)$input['product_id'];
        $quantity = (int)$input['quantity'];

        // Check stock
        $stmt = $conn->prepare("SELECT Quantity_Available, Price FROM Product WHERE Product_ID = ?");
        $stmt->bind_param('i', $product_id);
        $stmt->execute();
        $product = $stmt->get_result()->fetch_assoc();
        $stmt->close();

        if (!$product) {
            echo json_encode(['status' => 'error', 'message' => 'Product not found']);
            break;
        }

        if ($quantity > $product['Quantity_Available']) {
            echo json_encode(['status' => 'error', 'message' => 'Insufficient stock. Available: ' . $product['Quantity_Available']]);
            break;
        }

        // Generate new order ID
        $result = $conn->query("SELECT MAX(Order_ID) as max_id FROM Orders");
        $max_id = $result->fetch_assoc()['max_id'];
        $new_order_id = $max_id ? $max_id + 1 : 306;

        $delivery_date = date('Y-m-d', strtotime('+7 days'));

        $stmt = $conn->prepare("INSERT INTO Orders (Order_ID, Product_ID, User_ID, Quantity_Ordered, Delivery_Date, Order_Status) VALUES (?, ?, 1, ?, ?, 'Pending')");
        $stmt->bind_param('iiis', $new_order_id, $product_id, $quantity, $delivery_date);

        if ($stmt->execute()) {
            // Update stock
            $new_qty = $product['Quantity_Available'] - $quantity;
            $update = $conn->prepare("UPDATE Product SET Quantity_Available = ? WHERE Product_ID = ?");
            $update->bind_param('ii', $new_qty, $product_id);
            $update->execute();
            $update->close();

            $total = $product['Price'] * $quantity;
            echo json_encode([
                'status' => 'success',
                'message' => "Order placed for $quantity units. Total: ₹$total",
                'order_id' => $new_order_id
            ]);
        } else {
            echo json_encode(['status' => 'error', 'message' => 'Failed to place order']);
        }
        $stmt->close();
        break;

    // ==================== GET CUSTOMER ORDERS ====================
    case 'get_customer_orders':
        $result = $conn->query("
            SELECT o.Order_ID, p.Product_Name, o.Quantity_Ordered as Quantity,
                   (o.Quantity_Ordered * p.Price) as Total_Amount,
                   o.Delivery_Date, o.Order_Status as Status
            FROM Orders o
            LEFT JOIN Product p ON o.Product_ID = p.Product_ID
            ORDER BY o.Order_ID DESC
        ");
        $orders = [];
        while ($row = $result->fetch_assoc()) {
            $orders[] = $row;
        }
        echo json_encode($orders);
        break;

    // ==================== CHATBOT QUERY ====================
    case 'chatbot_query':
        $query = strtolower($input['query'] ?? '');

        if (strpos($query, 'product') !== false || strpos($query, 'what do you') !== false) {
            $result = $conn->query("SELECT Product_Name, Price, Quantity_Available FROM Product LIMIT 5");
            $response = "Here are our products:\n";
            while ($row = $result->fetch_assoc()) {
                $response .= "• {$row['Product_Name']} - ₹{$row['Price']} (Stock: {$row['Quantity_Available']})\n";
            }
        } elseif (strpos($query, 'stock') !== false) {
            $result = $conn->query("SELECT Product_Name, Quantity_Available FROM Product ORDER BY Quantity_Available ASC LIMIT 5");
            $response = "Current stock levels:\n";
            while ($row = $result->fetch_assoc()) {
                $status = $row['Quantity_Available'] < 10 ? '⚠️ LOW' : '✅ OK';
                $response .= "• {$row['Product_Name']}: {$row['Quantity_Available']} {$status}\n";
            }
        } elseif (strpos($query, 'order') !== false) {
            $result = $conn->query("SELECT Order_ID, Order_Status FROM Orders ORDER BY Order_ID DESC LIMIT 5");
            $response = "Recent orders:\n";
            while ($row = $result->fetch_assoc()) {
                $response .= "• Order #{$row['Order_ID']}: {$row['Order_Status']}\n";
            }
        } elseif (strpos($query, 'deliver') !== false) {
            $response = "Standard delivery takes 5-7 business days. You can track your order status in the Orders section.";
        } elseif (strpos($query, 'hello') !== false || strpos($query, 'hi') !== false) {
            $response = "Hello! 👋 How can I help you today? I can answer questions about products, stock, orders, and delivery.";
        } else {
            $response = "I can help you with:\n• Products - Ask about our product catalog\n• Stock - Check inventory levels\n• Orders - Track your orders\n• Delivery - Delivery information\n\nWhat would you like to know?";
        }

        echo json_encode(['status' => 'success', 'response' => $response]);
        break;

    default:
        echo json_encode(['status' => 'error', 'message' => 'Invalid action']);
        break;
}

$conn->close();
?>
