<?php

$db = Database::getInstance()->getConnection();

// migrations/008_create_payments_table.php
$sql = "CREATE TABLE payments (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    loan_id INT NOT NULL,
    schedule_id INT,
    member_id INT NOT NULL,
    payment_date DATE NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    payment_type ENUM('normal', 'double', 'advance') DEFAULT 'normal',
    received_by INT,
    payment_note TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (loan_id) REFERENCES loan(loan_id),
    FOREIGN KEY (schedule_id) REFERENCES loan_repayment_schedule(schedule_id),
    FOREIGN KEY (member_id) REFERENCES members(member_id),
    FOREIGN KEY (received_by) REFERENCES users(user_id)
)";

$db->exec($sql);
