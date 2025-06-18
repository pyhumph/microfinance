<?php
include("../include/connection.php");


$conn = new mysqli($host, $user, $password, $dbname);
$message = "";

// Handle user creation
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $username = trim($_POST["username"]);
    $password = password_hash($_POST["password"], PASSWORD_DEFAULT);
    $role = $_POST["role"];
    $branchID = $_POST["branchID"];

    // Check for duplicate username
    $check = $conn->prepare("SELECT id FROM users WHERE username = ?");
    $check->bind_param("s", $username);
    $check->execute();
    $check->store_result();

    if ($check->num_rows > 0) {
        $message = "Username already exists.";
    } else {
        $stmt = $conn->prepare("INSERT INTO users (username, password, role, branchID) VALUES (?, ?, ?, ?)");
        $stmt->bind_param("sssi", $username, $password, $role, $branchID);
        if ($stmt->execute()) {
            $message = "User created successfully.";
        } else {
            $message = "Error creating user.";
        }
        $stmt->close();
    }
    $check->close();
}

// Fetch branches for dropdown
$branches = [];
$result = $conn->query("SELECT branchID, branchName FROM branch");
while ($row = $result->fetch_assoc()) {
    $branches[] = $row;
}
$conn->close();
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Create User | Admin</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body class="bg-light">
<div class="container mt-5">
    <div class="row justify-content-center">
        <div class="col-md-6 col-lg-5">
            <div class="card shadow">
                <div class="card-body">
                    <h4 class="card-title text-center mb-4">Create New User</h4>
                    <?php if ($message): ?>
                        <div class="alert alert-info"><?= $message ?></div>
                    <?php endif; ?>
                    <form method="post">
                        <div class="mb-3">
                            <label>Username</label>
                            <input type="text" name="username" class="form-control" required>
                        </div>

                        <div class="mb-3">
                            <label>Password</label>
                            <input type="password" name="password" class="form-control" required>
                        </div>

                        <div class="mb-3">
                            <label>Role</label>
                            <select name="role" class="form-select" required>
                                <option value="admin">Admin</option>
                                <option value="staff">Staff</option>
                            </select>
                        </div>

                        <div class="mb-3">
                            <label>Assign to Branch</label>
                            <select name="branchID" class="form-select" required>
                                <option value="">-- Select Branch --</option>
                                <?php foreach ($branches as $branch): ?>
                                    <option value="<?= $branch['branchID'] ?>"><?= htmlspecialchars($branch['branchName']) ?></option>
                                <?php endforeach; ?>
                            </select>
                        </div>

                        <button class="btn btn-primary w-100" type="submit">Create User</button>
                    </form>
                </div>
            </div>
        </div>
    </div>
</div>
</body>
</html>
