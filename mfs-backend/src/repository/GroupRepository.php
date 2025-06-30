<?php

namespace Microfinance\Repositories;

use Microfinance\Entities\Group;
use PDO;

class GroupRepository
{
    private $db;

    public function __construct(PDO $db)
    {
        $this->db = $db;
    }

    public function createGroup(Group $group): Group
    {
        $stmt = $this->db->prepare("
            INSERT INTO groups 
            (group_no, group_name, member_no, create_by, date) 
            VALUES (:group_no, :group_name, :member_no, :create_by, :date)
        ");

        $stmt->execute([
            ':group_no' => $group->group_no,
            ':group_name' => $group->group_name,
            ':member_no' => $group->member_no,
            ':create_by' => $group->created_by,
            ':date' => $group->date
        ]);

        $group->group_id = $this->db->lastInsertId();
        return $group;
    }

    public function getGroupById(int $id): ?Group
    {
        $stmt = $this->db->prepare("SELECT * FROM groups WHERE group_id = :id");
        $stmt->execute([':id' => $id]);
        $data = $stmt->fetch(PDO::FETCH_ASSOC);
        return $data ? new Group($data) : null;
    }

    public function getAllGroups(): array
    {
        $stmt = $this->db->query("SELECT * FROM groups ORDER BY created_at DESC");
        return array_map(function ($data) {
            return new Group($data);
        }, $stmt->fetchAll(PDO::FETCH_ASSOC));
    }

    public function updateGroup(Group $group): bool
    {
        $stmt = $this->db->prepare("
            UPDATE groups SET 
            group_name = :group_name,
            member_no = :member_no
            WHERE group_id = :group_id
        ");

        return $stmt->execute([
            ':group_name' => $group->group_name,
            ':member_no' => $group->member_no,
            ':group_id' => $group->group_id
        ]);
    }

    public function deleteGroup(int $id): bool
    {
        $stmt = $this->db->prepare("DELETE FROM groups WHERE group_id = :id");
        return $stmt->execute([':id' => $id]);
    }

    public function generateGroupNo(): string
    {
        $stmt = $this->db->query("SELECT COUNT(*) as count FROM groups");
        $count = $stmt->fetch(PDO::FETCH_ASSOC)['count'] + 1;
        return 'GRP' . str_pad($count, 5, '0', STR_PAD_LEFT);
    }
}
