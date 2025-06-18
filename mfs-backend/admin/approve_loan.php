<?php
session_start();
include("../include/connection.php");

$conn = new mysqli($host, $user, $password, $dbname);

$id = $_GET['loanID'];

$sql = "SELECT * FROM loan_applications WHERE loanID = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $id);
$stmt->execute();
$app = $stmt->get_result()->fetch_assoc();

if ($app) {
    // Prepare SQL to insert into loan table including end_date (NOW() + INTERVAL 36 DAY)
    $stmt = $conn->prepare("
        INSERT INTO loan (
            memberNo, amount, form_fee, interest, TotalLoan, LoanBalance, date, endDate
        ) 
        VALUES (
            ?, ?, ?, ?, ?, ?, NOW(), DATE_ADD(NOW(), INTERVAL 36 DAY)
        )
    ");
    $stmt->bind_param(
        "iddddd",
        $app['memberNo'],
        $app['requestedAmount'],
        $app['formFee'],
        $app['interest'],
        $app['totalLoan'],
        $app['totalLoan']
    );
    $stmt->execute();

    // Update loan_applications status
    $stmt = $conn->prepare("
        UPDATE loan_applications 
        SET status = 'approved', approvedDate = NOW(), approvedBy = ? 
        WHERE loanID = ?
    ");
    $stmt->bind_param("ii", $_SESSION['user_id'], $id);
    $stmt->execute();
}

header("Location: pending_loans.php");
exit;
?>
