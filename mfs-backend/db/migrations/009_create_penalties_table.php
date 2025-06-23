<?php
$db = Database::getInstance()->getConnection();

$sql = "CREATE TABLE IF NOT EXISTS penalties (
    penalty_id INT AUTO_INCREMENT PRIMARY KEY,
    loan_id INT NOT NULL,
    schedule_id INT,
    penalty_date DATE NOT NULL,
    penalty_amount DECIMAL(15,2) NOT NULL,
    reason TEXT,
    issued_by INT,
    payment_status ENUM('pending', 'paid') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (loan_id) REFERENCES loan(loan_id),
    FOREIGN KEY (schedule_id) REFERENCES loan_repayment_schedule(schedule_id),
    FOREIGN KEY (issued_by) REFERENCES users(user_id)
)";

$db->exec($sql);
