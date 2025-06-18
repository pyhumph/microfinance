<?php
session_start();
if (!isset($_SESSION['loggedin']) || !$_SESSION['loggedin']) {
    header("Location: index.php");
    exit;
}

include("../include/connection.php");

$conn = new mysqli($host, $user, $password, $dbname);

// Handle new branch submission
if ($_SERVER["REQUEST_METHOD"] == "POST" && isset($_POST['add_branch'])) {
    $branchName = trim($_POST['branchName']);
    $branchLocation = trim($_POST['branchLocation']);

    if (!empty($branchName)) {
        $stmt = $conn->prepare("INSERT INTO branch (branchName, branchLocation) VALUES (?, ?)");
        $stmt->bind_param("ss", $branchName, $branchLocation);
        $stmt->execute();
        $stmt->close();
        $successMsg = "Branch added successfully!";
    } else {
        $errorMsg = "Branch name is required.";
    }
}

// Fetch all branches
$branches = [];
$result = $conn->query("SELECT * FROM branch ORDER BY branchID DESC");
while ($row = $result->fetch_assoc()) {
    $branches[] = $row;
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Branch Management</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="bg-light">
<div class="container mt-5">
    <h3 class="text-center mb-4">Branch Management</h3>

    <?php if (!empty($successMsg)) : ?>
        <div class="alert alert-success"><?= $successMsg ?></div>
    <?php elseif (!empty($errorMsg)) : ?>
        <div class="alert alert-danger"><?= $errorMsg ?></div>
    <?php endif; ?>

    <div class="card mb-4">
        <div class="card-header">Add New Branch</div>
        <div class="card-body">
            <form method="post">
                <div class="mb-3">
                    <label for="branchName" class="form-label">Branch Name</label>
                    <input type="text" name="branchName" id="branchName" class="form-control" required>
                </div>
                <div class="mb-3">
                    <label for="branchLocation" class="form-label">Branch Location</label>
                    <input type="text" name="branchLocation" id="branchLocation" class="form-control">
                </div>
                <button type="submit" name="add_branch" class="btn btn-primary">Add Branch</button>
            </form>
        </div>
    </div>

    <div class="card">
        <div class="card-header">Existing Branches</div>
        <div class="card-body">
            <table class="table table-bordered table-striped">
                <thead>
                    <tr>
                        <th>BranchID</th>
                        <th>Branch Name</th>
                        <th>Location</th>
                    </tr>
                </thead>
                <tbody>
                <?php foreach ($branches as $branch) : ?>
                    <tr>
                        <td><?= $branch['branchID'] ?></td>
                        <td><?= htmlspecialchars($branch['branchName']) ?></td>
                        <td><?= htmlspecialchars($branch['branchLocation']) ?></td>
                    </tr>
                <?php endforeach; ?>
                </tbody>
            </table>
        </div>
    </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
