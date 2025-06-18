<?php
header("X-Robots-Tag: noindex, nofollow", true);

// Database connection
include("../include/connection.php");

$conn = new mysqli($host, $user, $password, $dbname);
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

$sql = "SELECT * FROM member
   JOIN branch ON(branch.branchID = member.branchID)";

$result = $conn->query($sql);
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Collection Records</title>
    <!-- Bootstrap CSS for responsive design -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0-alpha1/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.datatables.net/1.11.5/css/jquery.dataTables.min.css">
    <style>
        body {
            font-family: Arial, sans-serif;
            background-color: #f4f4f4;
        }
        table.dataTable td, table.dataTable th {
            padding: 10px;
            border-bottom: 1px solid #ddd;
        }
        
        /* Search container styling */
        .dataTables_wrapper .dataTables_filter {
            float: right;
            margin-right: 15px;
        }
        
        /* Search label on left side of input */
        .dataTables_wrapper .dataTables_filter label {
            display: flex;
            align-items: center;
        }
        
        /* Search input styling */
        .dataTables_wrapper .dataTables_filter input {
            margin-left: 10px;
            padding: 5px;
            border: 1px solid #ddd;
            border-radius: 4px;
            width: 200px;
        }
        
        /* Bottom controls container */
        .dataTables_wrapper .bottom-controls {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 15px;
        }
        
        /* Entries info styling */
        .dataTables_wrapper .dataTables_info {
            padding: 0;
            margin: 0;
        }
        
        /* Length menu styling */
        .dataTables_wrapper .dataTables_length {
            padding: 0;
            margin: 0;
        }
        
        /* Pagination styling */
        .dataTables_wrapper .dataTables_paginate {
            padding: 0;
            margin: 0;
        }
        
        /* Responsive adjustments */
        @media (max-width: 768px) {
            .dataTables_wrapper .dataTables_filter {
                float: none;
                text-align: left;
                margin: 10px 0;
            }
            .dataTables_wrapper .bottom-controls {
                flex-direction: column;
                align-items: flex-start;
            }
            .dataTables_wrapper .dataTables_paginate {
                margin-top: 10px;
            }
        }
    </style>
</head>
<body>

<div class="container mt-4">
    <a href="home.php" class="btn btn-primary btn-main">Back to Home Page</a>
    <h2 class="text-center mb-4">Customers Records</h2>
    <div class="table-responsive">
        <table id="collectionTable" class="table table-striped table-bordered">
            <thead>
                <tr>
                    <th>Memb ID</th>
                    <th>Member Name</th>
                    <th>Member Details</th>
                    <th>BranchName</th>
		             <th>Action</th>
					
                </tr>
            </thead>
            <tbody>
                <?php if ($result->num_rows > 0): ?>
                    <?php while($row = $result->fetch_assoc()): ?>
                        <tr>
                            <td><?php echo $row['memberNo']; ?></td>
                            <td><?php echo $row['memberName']; ?></td>
							<td><?php echo $row['memberPhoneNo']; ?></td>
							<td><?php echo $row['branchName']; ?></td>
                            <td>
                                <a href="member_details.php?memberNo=<?php echo $row['memberNo']; ?>" class="btn btn-sm btn-info">
                                    View Details
                                </a>
                            </td>
                        </tr>
                    <?php endwhile; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

<!-- Include jQuery and DataTables JS -->
<script src="https://code.jquery.com/jquery-3.5.1.js"></script>
<script src="https://cdn.datatables.net/1.11.5/js/jquery.dataTables.min.js"></script>

<script>
    $(document).ready(function() {
        $('#collectionTable').DataTable({
            "dom": '<"top"f>rt<"bottom-controls"lip><"clear">',
            "language": {
                "search": "Search:",
                "searchPlaceholder": "Type to filter...",
                "lengthMenu": "Show _MENU_ entries",
                "info": "Showing _START_ to _END_ of _TOTAL_ entries"
            },
            "columnDefs": [
                {"orderable": false, "targets": [3]}
            ],
            "initComplete": function() {
                // Additional styling
                $('.dataTables_filter input').addClass('form-control form-control-sm');
                $('.dataTables_length select').addClass('form-select form-select-sm');
                
                // Ensure bottom controls stay in one line
                $('.bottom-controls').css('display', 'flex');
            }
        });
    });
</script>

<!-- Bootstrap JS for responsive design -->
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0-alpha1/dist/js/bootstrap.bundle.min.js"></script>

</body>
</html>