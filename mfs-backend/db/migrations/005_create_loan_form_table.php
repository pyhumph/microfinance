<?php

$db = Database::getInstance()->getConnection();

// create users table
$sql = "CREATE TABLE IF NOT EXISTS loan_form (
    form_id INT AUTO_INCREMENT PRIMARY KEY,
    form_no VARCHAR(20) NOT NULL UNIQUE,
    loan_amount DECIMAL(15, 2) NOT NULL,
    form_price DECIMAL(15, 2) NOT NULL,
    issued_by INT,
    date_issued DATE,
    status ENUM('active', 'inactive') DEFAULT 'active',
    admin_review_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    admin_note TEXT,
    create_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (issued_by) REFERENCES users(user_id);
)";

$db->exec($sql);
