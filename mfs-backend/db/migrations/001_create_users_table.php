<?php

$db = Database::getInstance()->getConnection();

// create users table
$sql = "CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'loan_officer') DEFAULT 'admin',
    is_active BOOLEAN DEFAULT TRUE,
    phone VARCHAR(20),
    email VARCHAR(100),
    date DATE NOT NULL,
    created_at TIME_STAMP DEFAULT CURRENT_TIMESTAMP
)";

$db->exec($sql);
