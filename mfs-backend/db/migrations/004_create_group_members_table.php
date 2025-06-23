 <?php

    $db = Database::getInstance()->getConnection();

    // create groups table
    $sql = "CREATE TABLE IF NOT EXISTS groups_members (
        groups_members_id INT AUTO_INCREMENT PRIMARY KEY,
        group_id INT NOT NULL,
        member_id INT NOT NULL,
        join_date DATE NOT NULL,
        UNIQUE KEY unique_group_member (group_id, member_id),
        FOREIGN KEY (group_id) REFERENCES groups(group_id) ON DELETE CASCADE,
        FOREIGN KEY (member_id) REFERENCES members(member_id) ON DELETE CASCADE
    )";

    $db->exec($sql);
