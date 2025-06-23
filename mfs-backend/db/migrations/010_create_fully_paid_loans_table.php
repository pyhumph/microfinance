<?php
$db = Database::getInstance()->getConnection();

$sql = "CREATE TABLE IF NOT EXISTS fully_paid_loans (
    loan_id INT PRIMARY KEY,
    member_id INT NOT NULL,
    principal_amount DECIMAL(15,2) NOT NULL,
    interest_amount DECIMAL(15,2) NOT NULL,
    total_amount DECIMAL(15,2) NOT NULL,
    status ENUM('completed') DEFAULT 'completed',
    last_payment_date DATE NOT NULL,
    FOREIGN KEY (loan_id) REFERENCES loan(loan_id),
    FOREIGN KEY (member_id) REFERENCES members(member_id)
)";

$db->exec($sql);
