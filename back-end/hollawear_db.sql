-- =====================================
-- 1. BUAT USER
-- =====================================
CREATE USER IF NOT EXISTS 'hollawear_app'@'localhost' IDENTIFIED BY 'Holla123!';
GRANT ALL PRIVILEGES ON design_thinking_aulia.* TO 'hollawear_app'@'localhost';
FLUSH PRIVILEGES;


-- =====================================
-- 2. BUAT DATABASE BARU
-- =====================================
DROP DATABASE IF EXISTS design_thinking_aulia;
CREATE DATABASE design_thinking_aulia;
USE design_thinking_aulia;


-- =====================================
-- 3. TABEL PRODUCTS
-- =====================================
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    price INT NOT NULL,
    image_url VARCHAR(500),
    description TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;


-- =====================================
-- 4. SAMPLE DATA 
-- =====================================
INSERT INTO products (name, category, price, image_url, description) VALUES
-- 1. Stripe / Cetak
('Jeno Pants - Celana Linen Stripe', 'Cetak / Stripe', 249000,
 'https://image.uniqlo.com/UQ/ST3/id/imagesgoods/477006/item/idgoods_56_477006_3x4.jpg',
 'Celana linen motif stripe yang breathable dan ringan, cocok untuk aktivitas santai sehari-hari.'),

-- 2. Pastel wide pants
('Linen Wide Pants Pastel', 'Pastel', 269000,
 'https://atala.co.id/cdn/shop/files/WideLinenPantsLightTaupe_1.jpg?v=1722481387&width=1080',
 'Celana linen wide-cut dengan nuansa pastel lembut, pas untuk tampilan chic namun tetap nyaman.'),

-- 3. Floral trousers
('Floral Linen Trousers', 'Floral', 299000,
 'https://mediahub.karenmillen.com/bkk18491_floral_xl?qlt=85&w=696&h=0&fit=ctn&fmt=webp',
 'Celana linen bermotif floral yang manis, cocok dipadukan dengan atasan basic untuk look feminin.'),

-- 4. Colour block / colourful pants
('Colour Block Linen Pants', 'Colours', 259000,
 'https://www.helloboutique.com/images/items/xlarge/Linen-Color-Block-Pant-by-Alembika-21160-72341.jpg',
 'Celana linen colourful dengan nuansa playful, cocok untuk tampilan kasual yang standout.'),

-- 5. Beige linen basic
('Classic Beige Linen Pants', 'Pastel', 279000,
 'https://bananaclub.co.in/cdn/shop/files/ClassicBeigeStripeBlendedLinenshirt_4.jpg?v=1763373002&width=3560',
 'Celana linen warna beige klasik, mudah dipadukan dan cocok untuk suasana semi-formal maupun santai.'),

-- 6. Grey relaxed linen pants
('Dark Grey Relaxed Linen Pants', 'Colours', 289000,
 'https://image.hm.com/assets/hm/38/ba/38baf13b457adb7cc732f8cd291a78194f9f6781.jpg?imwidth=2160',
 'Celana linen warna abu gelap dengan potongan relaxed, nyaman dipakai seharian.'),

-- 7. Pink floral linen pants
('Soft Pink Floral Linen Pants', 'Floral', 295000,
 'https://images.pexels.com/photos/3857532/pexels-photo-3857532.jpeg?auto=compress&cs=tinysrgb&w=800',
 'Celana linen bermotif floral pink yang manis, cocok untuk brunch, jalan-jalan, atau acara santai.'),

-- 8. Striped neutral linen pants
('Striped Neutral Linen Pants', 'Cetak / Stripe', 255000,
 'https://images.pexels.com/photos/19915595/pexels-photo-19915595.jpeg?auto=compress&cs=tinysrgb&w=800',
 'Celana linen dengan motif garis netral yang elegan, mudah dipadukan dengan berbagai jenis atasan.');


-- =====================================
-- 5. TABEL CART_ITEMS
-- =====================================
CREATE TABLE cart_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_cart_product
        FOREIGN KEY (product_id)
        REFERENCES products(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB;


-- =====================================
-- 6. TABEL WISHLIST_ITEMS
-- =====================================
CREATE TABLE wishlist_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_wishlist_product
        FOREIGN KEY (product_id)
        REFERENCES products(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB;

