
<?php
header("X-Robots-Tag: noindex, nofollow", true);
include("../include/connection.php");


$conn = new mysqli($host, $user, $password, $dbname);



// Validate memberNo (prevent SQL injection)
$memberNo = isset($_GET['memberNo']) ? intval($_GET['memberNo']) : 0;
if ($memberNo <= 0) {
    die("Invalid member ID.");
}

$conn = new mysqli($host, $user, $password, $dbname);
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// Fetch member's personal details
$memberSql = "SELECT * FROM member WHERE memberNo = $memberNo";
$memberResult = $conn->query($memberSql);
$member = $memberResult->fetch_assoc();

// Fetch member's loan history
// $loanSql = "SELECT * FROM loan WHERE memberNo = $memberNo ORDER BY date DESC";
// Replace the existing loanSql query with:
$loanSql = "SELECT *, 
           CASE WHEN LoanBalance <= 0 THEN 1 ELSE 0 END AS is_paid 
           FROM loan 
           WHERE memberNo = $memberNo 
           ORDER BY is_paid ASC, date DESC";

$loanResult = $conn->query($loanSql);
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Member Details</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.datatables.net/1.11.5/css/jquery.dataTables.min.css">
    <style>
        .detail-card {
            background: rgba(18, 33, 61, 0.8);
            color: white;
            border-radius: 10px;
            padding: 20px;
            margin-bottom: 20px;
        }
        .table-responsive {
            background: white;
            border-radius: 10px;
            padding: 15px;
        }
    </style>
</head>
<body>
    <div class="container py-4">
        <!-- Back Button -->
        <a href="view_members.php" class="btn btn-secondary mb-4">
            <i class="fas fa-arrow-left"></i> Back to Members
        </a>

        <!-- Personal Details Card -->
        <div class="detail-card">
            <h2 class="mb-4"><?php echo htmlspecialchars($member['memberName']); ?></h2>
            <div class="row">
                <div class="col-md-6">
                    <p><strong>Phone:</strong> <?php echo htmlspecialchars($member['memberPhoneNo']); ?></p>
                    <p><strong>Address:</strong> <?php echo htmlspecialchars($member['memberAddress']); ?>
                    <br>
                    <!-- <a href="https://www.google.com/maps/search/?api=1&query=<?php echo urlencode($member['memberAddress']); ?>" 
                        target="_blank" class="btn btn-sm btn-outline-light mt-1">
                        <i class="fas fa-map-marker-alt"></i> View on Map
                    </a> -->
                    </p>
                </div>
                <div class="col-md-6">
                    <p><strong>Member Since:</strong> <?php echo htmlspecialchars($member['regDate']); ?></p>
                    <p><strong>Member ID:</strong> <?php echo $memberNo; ?></p>
                </div>
            </div>
        </div>

        <!-- Loan History Table -->
        <h3 class="mt-4 mb-3">Loan History</h3>
        <div class="table-responsive">
            <table id="loanTable" class="table table-striped">
                <thead>
                    <tr>
                        <th>Loan ID</th>
                        <th>Date</th>
                        <th>Total Loan (Tsh)</th>
                        <th>Paid (Tsh)</th>
                        <th>Balance (Tsh)</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    <?php if ($loanResult->num_rows > 0): ?>
                        <?php while($loan = $loanResult->fetch_assoc()): ?>
                             <tr class="clickable-row" onclick="window.location='loan_details.php?loanNo=<?php echo $loan['loanNo']; ?>'" 
                                 style="cursor: pointer;">
                                <td><?php echo $loan['loanNo']; ?></td>
                                <td><?php echo $loan['date']; ?></td>
                                <td><?php echo number_format($loan['TotalLoan']); ?></td>
                                <td><?php echo number_format($loan['TotalLoan'] - $loan['LoanBalance']); ?></td>
                                <td><?php echo number_format($loan['LoanBalance']); ?></td>
                                <td>
                                    <span class="badge <?php echo ($loan['LoanBalance'] <= 0) ? 'bg-success' : 'bg-warning'; ?>">
                                        <?php echo ($loan['LoanBalance'] <= 0) ? 'Paid' : 'Pending'; ?>
                                    </span>
                                </td>
                            </tr>
                        <?php endwhile; ?>
                    <?php else: ?>
                        <tr>
                            <td colspan="6" class="text-center">No loan history found.</td>
                        </tr>
                    <?php endif; ?>
                </tbody>
            </table>
        </div>
        <!-- Below the Loan History Table -->
        <div class="mt-4">
        <h4>Recent Payments</h4>
        <table class="table table-sm">
            <thead>
            <tr>
                <th>Loan ID</th>
                <th>Date</th>
                <th>Amount (Tsh)</th>
            </tr>
            </thead>
            <tbody>
            <?php
            $recentPayments = $conn->query("
				SELECT * FROM
 collection
 JOIN loan  ON (collection.loanNo = loan.loanNo)
where collection.memberNo = $memberNo
ORDER BY collection.paidDate DESC
limit 5
            ");
            while($payment = $recentPayments->fetch_assoc()): ?>
                <tr>
                <td><?php echo $payment['loanNo']; ?></td>
                <td><?php echo $payment['paidDate']; ?></td>
                <td><?php echo number_format($payment['amount']); ?></td>
                </tr>
            <?php endwhile; ?>
            </tbody>
        </table>
        </div>
    </div>

    <!-- Scripts -->
    <script src="https://code.jquery.com/jquery-3.5.1.js"></script>
    <script src="https://cdn.datatables.net/1.11.5/js/jquery.dataTables.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/js/all.min.js"></script>
    <script>
        $(document).ready(function() {
            $('#loanTable').DataTable({
                "order": [[1, "desc"]] // Sort by date descending
            });
        });
    </script>
</body>
</html>