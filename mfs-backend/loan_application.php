<?php
session_start();
include("include/connection.php");


if (!isset($_SESSION['loggedin']) ) {
    header("Location: login.php");
    exit;
}

$conn = new mysqli($host, $user, $password, $dbname);



// Get logged-in user's branchID
$branchID = $_SESSION['branchID'] ?? null;


$success = $error = "";


if ($_SERVER["REQUEST_METHOD"] == "POST") {

		
    $memberID = $_POST['memberNo'];
    $amount = floatval($_POST['requestedAmount']);
    $reason = $_POST['reason'];
    $branchID = $_SESSION['branchID'];
		

    // Calculations
    $formFee = $amount * 0.05;
    $interest = $amount * 0.20;
    $totalLoan = $amount + $formFee + $interest;

/*
    $stmt = $conn->prepare("INSERT INTO loan_applications (memberNo, requestedAmount, formFee, interest, totalLoan, reason, branchID) VALUES (?, ?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("iddddsi", $memberID, $amount, $formFee, $interest, $totalLoan, $reason, $branchID);

    if ($stmt->execute()) {
        $success = "Loan application submitted successfully.";
    } else {
        $error = "Failed to submit loan application.";
    }
    $stmt->close();
*/


		// Check if member has an active loan (LoanBalance > 0)
		$checkLoan = $conn->prepare("SELECT * FROM loan WHERE memberNo = ? AND LoanBalance > 0");
		$checkLoan->bind_param("i", $memberID);
		$checkLoan->execute();
		$existingLoan = $checkLoan->get_result();

		if ($existingLoan->num_rows > 0) {
			$error = "This member already has an active loan. Please clear the current loan before applying for a new one.";
		} else {
			// Proceed with inserting loan application
			$stmt = $conn->prepare("INSERT INTO loan_applications (memberNo, requestedAmount, formFee, interest, totalLoan, reason, branchID) VALUES (?, ?, ?, ?, ?, ?, ?)");
			$stmt->bind_param("iddddsi", $memberID, $amount, $formFee, $interest, $totalLoan, $reason, $branchID);

			if ($stmt->execute()) {
				$success = "Loan application submitted successfully.";
			} else {
				$error = "Failed to submit loan application.";
			}
			$stmt->close();
		}
		$checkLoan->close();

}

// Fetch members for dropdown
$member = [];
$stmt = $conn->prepare("SELECT memberNo, memberName FROM member WHERE branchID = ?");
$stmt->bind_param("i", $_SESSION['branchID']);
$stmt->execute();
$result = $stmt->get_result();
while ($row = $result->fetch_assoc()) {
    $member[] = $row;
}
$stmt->close();
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Apply for Loan</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="bg-light">
<div class="container mt-5">
    <div class="col-md-6 offset-md-3">
        <h4 class="mb-3">Loan Application</h4>
		<a href="home.php" class="btn btn-secondary mb-3">← Back to Home</a>

        <?php if ($success): ?>
            <div class="alert alert-success"><?= $success ?></div>
        <?php elseif ($error): ?>
            <div class="alert alert-danger"><?= $error ?></div>
        <?php endif; ?>

        <form method="post">
            <div class="mb-3">
                <label for="memberNo" class="form-label">Select Member</label>
                <select name="memberNo" class="form-select" required>
                    <option value="">Choose...</option>
                    <?php foreach ($member as $member): ?>
                        <option value="<?= $member['memberNo'] ?>"><?= $member['memberName'] ?></option>
                    <?php endforeach; ?>
                </select>
            </div>

            <div class="mb-3">
                <label for="requestedAmount" class="form-label">Loan Amount</label>
                <input type="number" name="requestedAmount" class="form-control" step="0.01" required>
            </div>

            <div class="mb-3">
                <label for="reason" class="form-label">Reason for Loan</label>
                <textarea name="reason" class="form-control" rows="3" required></textarea>
            </div>

            <button type="submit" class="btn btn-primary w-100">Submit Application</button>
        </form>
    </div>
</div>
</body>
</html>
