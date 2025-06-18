<?php
include("../include/connection.php");


$conn = new mysqli($host, $user, $password, $dbname);

$id = $_GET['loanID'];


$sql = "SELECT * FROM loan_applications WHERE loanID = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $id);
$stmt->execute();
$app = $stmt->get_result()->fetch_assoc();

if ($app) {

    // Update application status	
    $stmt = $conn->prepare("UPDATE loan_applications SET status = 'rejected', approvedDate = NOW(), approvedBy = ? WHERE loanID = ?");
    $stmt->bind_param("ii", $_SESSION['user_id'], $id);
    $stmt->execute();

}

header("Location: pending_loans.php");
exit;
