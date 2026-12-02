INSERT IGNORE INTO category_005_tb (name, sort_order) VALUES
('จานเดียว', 1),
('กับข้าว', 2),
('ต้มและแกง', 3),
('เครื่องดื่ม', 4),
('ของหวาน', 5);

INSERT IGNORE INTO food_005_tb (category_id, name, description, price_baht, image_key, is_available, sort_order)
SELECT id, 'ข้าวกะเพราหมูสับ', 'เผ็ดได้ตามสั่ง ขอไข่ดาวได้', 55.00, 'basil', 1, 1 FROM category_005_tb WHERE name = 'จานเดียว';

INSERT IGNORE INTO food_005_tb (category_id, name, description, price_baht, image_key, is_available, sort_order)
SELECT id, 'ข้าวกะเพราไก่', 'สะโพกไก่สับ ใบกะเพราไฟแรง', 55.00, 'chicken', 1, 2 FROM category_005_tb WHERE name = 'จานเดียว';

INSERT IGNORE INTO food_005_tb (category_id, name, description, price_baht, image_key, is_available, sort_order)
SELECT id, 'ข้าวไข่เจียว', 'ไข่เจียวฟู ราดข้าวสวย', 45.00, 'omelette', 1, 3 FROM category_005_tb WHERE name = 'จานเดียว';

INSERT IGNORE INTO food_005_tb (category_id, name, description, price_baht, image_key, is_available, sort_order)
SELECT id, 'ข้าวหมูกรอบ', 'หมูกรอบ กะหล่ำปลี ซีอิ๊วหวาน', 70.00, 'crispy', 1, 4 FROM category_005_tb WHERE name = 'จานเดียว';

INSERT IGNORE INTO food_005_tb (category_id, name, description, price_baht, image_key, is_available, sort_order)
SELECT id, 'ผัดไทยกุ้ง', 'เส้นจันท์ กุ้งสด ถั่วงอก มะนาว', 65.00, 'padthai', 1, 5 FROM category_005_tb WHERE name = 'จานเดียว';

INSERT IGNORE INTO food_005_tb (category_id, name, description, price_baht, image_key, is_available, sort_order)
SELECT id, 'ผัดคะน้าหมูกรอบ', 'คะน้าไฟแดง หมูกรอบ', 60.00, 'kale', 1, 1 FROM category_005_tb WHERE name = 'กับข้าว';

INSERT IGNORE INTO food_005_tb (category_id, name, description, price_baht, image_key, is_available, sort_order)
SELECT id, 'ไข่ดาว', 'ขอบกรอบ เพิ่มกับจานอื่นได้', 15.00, 'egg', 1, 2 FROM category_005_tb WHERE name = 'กับข้าว';

INSERT IGNORE INTO food_005_tb (category_id, name, description, price_baht, image_key, is_available, sort_order)
SELECT id, 'ต้มยำกุ้ง', 'น้ำข้น รสจัด มะนาว', 90.00, 'tomyum', 1, 1 FROM category_005_tb WHERE name = 'ต้มและแกง';

INSERT IGNORE INTO food_005_tb (category_id, name, description, price_baht, image_key, is_available, sort_order)
SELECT id, 'แกงเขียวหวานไก่', 'กะทิ มะเขือ โหระพา', 75.00, 'curry', 1, 2 FROM category_005_tb WHERE name = 'ต้มและแกง';

INSERT IGNORE INTO food_005_tb (category_id, name, description, price_baht, image_key, is_available, sort_order)
SELECT id, 'ชาเย็น', 'ชาไทย หวานมัน', 25.00, 'tea', 1, 1 FROM category_005_tb WHERE name = 'เครื่องดื่ม';

INSERT IGNORE INTO food_005_tb (category_id, name, description, price_baht, image_key, is_available, sort_order)
SELECT id, 'น้ำเปล่า', 'ขวดเย็น', 10.00, 'water', 1, 2 FROM category_005_tb WHERE name = 'เครื่องดื่ม';

INSERT IGNORE INTO food_005_tb (category_id, name, description, price_baht, image_key, is_available, sort_order)
SELECT id, 'ข้าวเหนียวมะม่วง', 'มะม่วงสุก ข้าวเหนียวมูน', 45.00, 'mango', 1, 1 FROM category_005_tb WHERE name = 'ของหวาน';
