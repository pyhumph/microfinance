<?php

$db = Database::getInstance()->getConnection();

// migrations/006_create_loan_table.php
$sql = "CREATE TABLE IF NOT EXISTS loan (
    loan_id INT AUTO_INCREMENT PRIMARY KEY,
    loan_no VARCHAR(20) NOT NULL UNIQUE,
    form_id INT NOT NULL,
    member_id INT NOT NULL,
    loan_amount DECIMAL(15,2) NOT NULL,
    reason TEXT,
    date_issued DATE NOT NULL,
    loan_duration INT NOT NULL,
    issued_by INT,
    status ENUM('active', 'pending', 'completed') DEFAULT 'pending',
    repayment_start_date DATE,
    loan_duration_months INT,
    installment_interval INT,
    total_installments INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (form_id) REFERENCES loan_form(form_id),
    FOREIGN KEY (member_id) REFERENCES members(member_id),
    FOREIGN KEY (issued_by) REFERENCES users(user_id)
)";

$db->exec($sql);
