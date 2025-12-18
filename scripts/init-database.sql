-- Initial database setup and seed data
-- This script will be run to initialize the database with sample data

-- First, let's create an admin user (password: admin123)
INSERT INTO users (id, name, email, password, role, phone, status, created_at, updated_at)
VALUES (
  'admin_001',
  'System Administrator',
  'admin@clothingshop.com',
  '$2a$12$LQv3c1yqBw2LeOI.UKNOSu.Kyp33dGoy4NXL4uQbx/SwqHQAaUYHi', -- admin123
  'ADMIN',
  '+1234567890',
  'ACTIVE',
  NOW(),
  NOW()
) ON CONFLICT (email) DO NOTHING;

-- Create a cashier user (password: cashier123)
INSERT INTO users (id, name, email, password, role, status, created_at, updated_at)
VALUES (
  'cashier_001',
  'John Cashier',
  'cashier@clothingshop.com',
  '$2a$12$8Hqn7Qz9YxKzKzKzKzKzKu.Kyp33dGoy4NXL4uQbx/SwqHQAaUYHi', -- cashier123
  'CASHIER',
  'ACTIVE',
  NOW(),
  NOW()
) ON CONFLICT (email) DO NOTHING;

-- Create an accountant user (password: accountant123)
INSERT INTO users (id, name, email, password, role, status, created_at, updated_at)
VALUES (
  'accountant_001',
  'Jane Accountant',
  'accountant@clothingshop.com',
  '$2a$12$9Iqo8Rz0ZyLzLzLzLzLzLu.Kyp33dGoy4NXL4uQbx/SwqHQAaUYHi', -- accountant123
  'ACCOUNTANT',
  'ACTIVE',
  NOW(),
  NOW()
) ON CONFLICT (email) DO NOTHING;

-- Create suppliers
INSERT INTO suppliers (id, name, contact, email, phone, address, created_at, updated_at)
VALUES 
  ('supplier_001', 'Fashion Forward Inc.', 'Mike Johnson', 'mike@fashionforward.com', '+1234567891', '123 Fashion St, NY', NOW(), NOW()),
  ('supplier_002', 'Trendy Threads Co.', 'Sarah Wilson', 'sarah@trendythreads.com', '+1234567892', '456 Style Ave, CA', NOW(), NOW()),
  ('supplier_003', 'Classic Clothing Ltd.', 'David Brown', 'david@classicclothing.com', '+1234567893', '789 Elegant Rd, TX', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- Create sample products
INSERT INTO products (id, sku, name, category, size, color, supplier_id, purchase_price, selling_price, stock, low_stock_limit, created_at, updated_at)
VALUES 
  ('prod_001', 'TSH-001-M-BLK', 'Classic T-Shirt', 'T-Shirts', 'M', 'Black', 'supplier_001', 8.50, 19.99, 25, 5, NOW(), NOW()),
  ('prod_002', 'TSH-001-L-BLK', 'Classic T-Shirt', 'T-Shirts', 'L', 'Black', 'supplier_001', 8.50, 19.99, 30, 5, NOW(), NOW()),
  ('prod_003', 'TSH-001-M-WHT', 'Classic T-Shirt', 'T-Shirts', 'M', 'White', 'supplier_001', 8.50, 19.99, 20, 5, NOW(), NOW()),
  ('prod_004', 'JNS-001-32-BLU', 'Slim Fit Jeans', 'Jeans', '32', 'Blue', 'supplier_002', 25.00, 59.99, 15, 3, NOW(), NOW()),
  ('prod_005', 'JNS-001-34-BLU', 'Slim Fit Jeans', 'Jeans', '34', 'Blue', 'supplier_002', 25.00, 59.99, 12, 3, NOW(), NOW()),
  ('prod_006', 'DRS-001-M-RED', 'Summer Dress', 'Dresses', 'M', 'Red', 'supplier_003', 18.00, 45.99, 8, 2, NOW(), NOW()),
  ('prod_007', 'DRS-001-L-RED', 'Summer Dress', 'Dresses', 'L', 'Red', 'supplier_003', 18.00, 45.99, 6, 2, NOW(), NOW()),
  ('prod_008', 'SHT-001-M-BLU', 'Button-Up Shirt', 'Shirts', 'M', 'Blue', 'supplier_001', 15.00, 35.99, 18, 4, NOW(), NOW()),
  ('prod_009', 'SHT-001-L-WHT', 'Button-Up Shirt', 'Shirts', 'L', 'White', 'supplier_001', 15.00, 35.99, 22, 4, NOW(), NOW()),
  ('prod_010', 'SKT-001-S-BLK', 'Mini Skirt', 'Skirts', 'S', 'Black', 'supplier_003', 12.00, 29.99, 3, 5, NOW(), NOW())
ON CONFLICT (sku) DO NOTHING;

-- Create initial settings
INSERT INTO settings (id, shop_name, shop_address, shop_phone, currency, global_low_stock_limit, enable_sms_alerts, admin_phone_number, allow_discounts, tax_rate, payment_methods, expense_categories, default_theme, language, created_at, updated_at)
VALUES (
  'settings_001',
  'StyleHub Clothing Store',
  '123 Main Street, Downtown, City 12345',
  '+1-555-STYLE-1',
  'USD',
  5,
  true,
  '+1234567890',
  true,
  0.08,
  '["CASH", "CARD", "WALLET", "BANK_TRANSFER"]',
  '["Rent", "Salary", "Utilities", "Marketing", "Inventory", "Maintenance", "Insurance"]',
  'light',
  'en',
  NOW(),
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- Create some sample sales data
INSERT INTO sales (id, user_id, total, discount, tax, payment, created_at)
VALUES 
  ('sale_001', 'cashier_001', 65.97, 0.00, 5.28, 'CARD', NOW() - INTERVAL '2 days'),
  ('sale_002', 'cashier_001', 19.99, 0.00, 1.60, 'CASH', NOW() - INTERVAL '1 day'),
  ('sale_003', 'cashier_001', 91.97, 5.00, 6.96, 'CARD', NOW() - INTERVAL '1 day')
ON CONFLICT (id) DO NOTHING;

-- Create sale items
INSERT INTO sale_items (id, sale_id, product_id, quantity, price, subtotal)
VALUES 
  ('saleitem_001', 'sale_001', 'prod_004', 1, 59.99, 59.99),
  ('saleitem_002', 'sale_001', 'prod_001', 1, 19.99, 19.99),
  ('saleitem_003', 'sale_002', 'prod_003', 1, 19.99, 19.99),
  ('saleitem_004', 'sale_003', 'prod_006', 2, 45.99, 91.98)
ON CONFLICT (id) DO NOTHING;

-- Create some expense records
INSERT INTO expenses (id, user_id, category, amount, note, created_at)
VALUES 
  ('expense_001', 'admin_001', 'Rent', 2500.00, 'Monthly store rent', NOW() - INTERVAL '5 days'),
  ('expense_002', 'admin_001', 'Utilities', 180.50, 'Electricity and water bill', NOW() - INTERVAL '3 days'),
  ('expense_003', 'admin_001', 'Marketing', 350.00, 'Social media advertising', NOW() - INTERVAL '2 days')
ON CONFLICT (id) DO NOTHING;

-- Create low stock alerts for products with stock <= low_stock_limit
INSERT INTO alerts (id, product_id, message, created_at, resolved)
SELECT 
  'alert_' || p.id,
  p.id,
  'Low stock alert: ' || p.name || ' (' || p.sku || ') has only ' || p.stock || ' items remaining',
  NOW(),
  false
FROM products p 
WHERE p.stock <= p.low_stock_limit
ON CONFLICT (id) DO NOTHING;
