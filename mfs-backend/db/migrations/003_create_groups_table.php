<?php
$db = Database::getInstance()->getConnection();

// create groups table
$sql = "CREATE TABLE IF NOT EXISTS groups(
    group_id INT AUTO_INCREMENT PRIMARY KEY,
    group_no VARCHAR(20) NOT NULL UNIQUE,
    group_name VARCHAR(100) NOT NULL,
    member_no VARCHAR(20),
    create_by INT,
    date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (member_no) REFERENCES members(member_no),
    FOREIGN KEY (create_by) REFERENCES users(user_id)
)";

$db->exec($sql);
