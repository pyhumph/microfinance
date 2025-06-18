<?php
header("X-Robots-Tag: noindex, nofollow", true);

session_start();
$userid = $_SESSION['user_id'];
$branchID = $_SESSION['branchID'] ?? null;

include("include/connection.php");

$conn = new mysqli($host, $user, $password, $dbname);
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

$message = "";

$memberNo = $_POST['memberNo'];
$loanNo = $_POST['loanNo'];
$paymentMethod = $_POST['paymentMethod'];

if ($paymentMethod === 'Cash') {
    $amountPaid = floatval(str_replace(',', '', $_POST['amountPaid']));
    $mpesaReceipt = null;
} elseif ($paymentMethod === 'Mpesa') {
    $amountPaid = floatval(str_replace(',', '', $_POST['mpesaAmount']));
    $mpesaReceipt = $_POST['mpesaReceipt'];
} else {
    die("Invalid payment method.");
}

// Generate unique receipt number
$receiptNo = 'RPT-' . time() . '-' . rand(1000, 9999);

// Begin transaction
$conn->begin_transaction();

try {
    // Insert into collection
    $insertSql = "
        INSERT INTO collection (memberNo, amountPaid, paidDate, id, loanNo, receiptNo, paymentMethod, mpesaReceipt) 
        VALUES (?, ?, NOW(), ?, ?, ?, ?, ?)";
    $stmt = $conn->prepare($insertSql);
    $stmt->bind_param("diiisss", $memberNo, $amountPaid, $userid, $loanNo, $receiptNo, $paymentMethod, $mpesaReceipt);
    $stmt->execute();

    // Update loan balance
    $updateSql = "UPDATE loan SET LoanBalance = LoanBalance - ? WHERE loanNo = ?";
    $stmt = $conn->prepare($updateSql);
    $stmt->bind_param("di", $amountPaid, $loanNo);
    $stmt->execute();

    // Get updated balance
    $loanQuery = "SELECT LoanBalance, endDate FROM loan WHERE loanNo = ?";
    $stmt = $conn->prepare($loanQuery);
    $stmt->bind_param("i", $loanNo);
    $stmt->execute();
    $result = $stmt->get_result();
    $loan = $result->fetch_assoc();
    $remainingBalance = $loan['LoanBalance'];
    $endDate = date("d-m-Y", strtotime($loan['endDate']));

    // Insert into logs
    $logSql = "
        INSERT INTO logs (memberNo, amount_Paid, LoanBalance, paidDate, receiptNo, branchID) 
        VALUES (?, ?, ?, NOW(), ?, ?)";
    $stmt = $conn->prepare($logSql);
    $stmt->bind_param("iiisi", $memberNo, $amountPaid, $remainingBalance, $receiptNo, $branchID);
    $stmt->execute();

    // Commit
    $conn->commit();

    // Get member info
    $memberQuery = "SELECT memberPhoneNo, memberName FROM member WHERE memberNo = ?";
    $stmt = $conn->prepare($memberQuery);
    $stmt->bind_param("i", $memberNo);
    $stmt->execute();
    $result = $stmt->get_result();
    $member = $result->fetch_assoc();

    // Format values
    $formattedAmountPaid = number_format($amountPaid, 2);
    $formattedRemainingBalance = number_format($remainingBalance, 2);

    // Prepare SMS
    $message = 'Ndugu ' . $member['memberName'] .
        ', Tumepokea kiasi cha Tsh ' . $formattedAmountPaid .
        '. Namba ya Risiti ni ' . $receiptNo .
        '. Baki yako ya mkopo ni Tsh ' . $formattedRemainingBalance .
        '. Tarehe ya mwisho kulipa mkopo ni ' . $endDate .
        '. Asante.';

    // BEEM SMS API
    $api_key = '8c4d89acc5393807';
    $secret_key = 'MzU4MmUyYjBmZDFmYTIxODc2ODBjYTAxMWRjOWRjOThiMjRmNjllYmMwMmQ4Yjc4YmM2MDAxZjg5YWY5MzdlYg==';

    $postData = array(
        'source_addr' => 'MKOMBOZI MF',
        'encoding' => 0,
        'schedule_time' => '',
        'message' => $message,
        'recipients' => [array('recipient_id' => '1', 'dest_addr' => '255' . $member['memberPhoneNo'])]
    );

    $Url = 'https://apisms.beem.africa/v1/send';

    $ch = curl_init($Url);
    curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, 0);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, 0);
    curl_setopt_array($ch, array(
        CURLOPT_POST => TRUE,
        CURLOPT_RETURNTRANSFER => TRUE,
        CURLOPT_HTTPHEADER => array(
            'Authorization:Basic ' . base64_encode("$api_key:$secret_key"),
            'Content-Type: application/json'
        ),
        CURLOPT_POSTFIELDS => json_encode($postData)
    ));

    $response = curl_exec($ch);
    if ($response === FALSE) {
        die(curl_error($ch));
    }
    curl_close($ch);

    $message = "Collection successfully recorded with receipt number: $receiptNo, and SMS has been sent.";

} catch (Exception $e) {
    $conn->rollback();
    $message = "Error: " . $e->getMessage();
}

$conn->close();
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Collection Process</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0-alpha1/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body>
<div class="container mt-5">
    <?php if ($message): ?>
        <div class="alert alert-success alert-dismissible fade show" role="alert">
            <?php echo $message; ?>
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    <?php endif; ?>
    <a href="home.php" class="btn btn-secondary mt-3">Go to Main Page</a>
</div>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0-alpha1/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
