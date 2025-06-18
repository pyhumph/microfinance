<?php
session_start();
include("include/connection.php");


if (!isset($_SESSION["loggedin"])) {
    header("Location: login.php");
    exit;
}


$conn = new mysqli($host, $user, $password, $dbname);

// Get logged-in user's branchID
$branchID = $_SESSION['branchID'] ?? null;


$message = "";

// Handle form submission
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $memberName = $_POST["memberName"];
    $memberPhone = $_POST["memberPhone"];
    $memberAddress = $_POST["memberAddress"]; // Add any other fields
	$regDate = $_POST["registrationDate"];

    $stmt = $conn->prepare("INSERT INTO member (memberName, memberPhoneNo, memberAddress, regDate, branchID) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("ssssi", $memberName, $memberPhone, $memberAddress,$regDate ,$branchID);

    if ($stmt->execute()) {
        $message = "Member registered successfully!";
    } else {
        $message = "Failed to register member.";
    }

    $stmt->close();
}
?>

<!DOCTYPE html>
<html>
<head>
    <title>Register Member</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="bg-light">
<div class="container mt-4">
    <div class="row justify-content-center">
        <div class="col-md-6">
            <h4 class="mb-4 text-center">Register New Member</h4>
            <?php if ($message): ?>
                <div class="alert alert-info"><?= $message ?></div>
            <?php endif; ?>
            <form method="POST">
                <div class="mb-3">
                    <label>Member Name</label>
                    <input type="text" name="memberName" class="form-control" required>
                </div>
                <div class="mb-3">
                    <label>Phone Number</label>
                    <input type="text" name="memberPhone" class="form-control" required>
                </div>
                <div class="mb-3">
                    <label>memberAddress</label>
					<input type="text" name="memberAddress" class="form-control">
                </div>
				<div class="mb-3">
					<label for="registrationDate" class="form-label">Registration Date</label>
					<input type="date" class="form-control" id="registrationDate" name="registrationDate" required>
				</div>
                <button type="submit" class="btn btn-success w-100">Register Member</button>
            </form>
        </div>
    </div>
</div>
</body>
</html>
