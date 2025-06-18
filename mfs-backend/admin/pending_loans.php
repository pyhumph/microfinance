<?php
include("../include/connection.php");
/*

session_start();

if ($_SESSION['role'] !== 'admin') {
    header("Location: home.php");
    exit;
}

*/


$conn = new mysqli($host, $user, $password, $dbname);

$sql = "SELECT
la.*, m.memberName,status 
FROM loan_applications la 
        JOIN member m ON la.memberNo = m.memberNo";

$result = $conn->query($sql);
?>

<!DOCTYPE html>
<html>
<head>
    <title>Pending Loan Applications</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="bg-light">
<div class="container mt-5">
    <h4>Pending Loan Applications</h4>
	<a href="home.php" class="btn btn-success btn-sm">Home</a>
    <table class="table table-bordered table-striped">
        <thead>
            <tr>
                <th>Member Name</th>
                <th>Amount</th>
                <th>Reason</th>
                <th>Date</th>
				<th>Status</th>
                <th>Actions</th>
            </tr>
        </thead>
        <tbody>
        <?php while ($row = $result->fetch_assoc()): ?>
            <tr>
                <td><?= $row['memberName'] ?></td>
                <td><?= number_format($row['requestedAmount'], 2) ?></td>
                <td><?= $row['reason'] ?></td>
                <td><?= $row['appliedDate'] ?></td>
				<td><?= $row['status'] ?></td>
                <td>
                    <a href="approve_loan.php?loanID=<?= $row['loanID'] ?>" class="btn btn-success btn-sm">Approve</a>
                    <a href="reject_loan.php?loanID=<?= $row['loanID'] ?>" class="btn btn-danger btn-sm">Reject</a>
                </td>
            </tr>
        <?php endwhile; ?>
        </tbody>
    </table>
</div>
</body>
</html>
