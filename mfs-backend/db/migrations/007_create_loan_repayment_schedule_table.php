<?php

$db = Database::getInstance()->getConnection();

// migrations/007_create_loan_repayment_schedule_table
$sql = "CREATE TABLE IF NOT EXISTS loan_repayment_schedule (
    schedule_id INT AUTO_INCREMENT PRIMARY KEY,
    loan_id INT NOT NULL,
    installment_no INT NOT NULL,
    due_date DATE NOT NULL,
    amount_due DECIMAL(15,2) NOT NULL,
    principal_amount DECIMAL(15,2) NOT NULL,
    interest_amount DECIMAL(15,2) NOT NULL,
    penalty_amount DECIMAL(15,2),
    status ENUM('pending', 'paid', 'overdue') DEFAULT 'pending',
    amount_paid DECIMAL(15,2),
    FOREIGN KEY (loan_id) REFERENCES loan(loan_id) ON DELETE CASCADE
)";

$db->exec($sql);
