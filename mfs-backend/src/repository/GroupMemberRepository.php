<?php

namespace Microfinance\Repositories;

use Microfinance\Entities\GroupMember;
use PDO;

class GroupMemberRepository
{
    private $db;

    public function __construct(PDO $db)
    {
        $this->db = $db;
    }

    public function addMemberToGroup(GroupMember $groupMember): GroupMember
    {
        $stmt = $this->db->prepare("
            INSERT INTO groups_members 
            (group_id, member_id, join_date) 
            VALUES (:group_id, :member_id, :join_date)
        ");

        $stmt->execute([
            ':group_id' => $groupMember->group_id,
            ':member_id' => $groupMember->member_id,
            ':join_date' => $groupMember->join_date
        ]);

        $groupMember->groups_members_id = $this->db->lastInsertId();
        return $groupMember;
    }

    public function removeMemberFromGroup(int $groupId, int $memberId): bool
    {
        $stmt = $this->db->prepare("
            DELETE FROM groups_members 
            WHERE group_id = :group_id AND member_id = :member_id
        ");
        return $stmt->execute([
            ':group_id' => $groupId,
            ':member_id' => $memberId
        ]);
    }

    public function getGroupMembers(int $groupId): array
    {
        $stmt = $this->db->prepare("
            SELECT m.* FROM members m
            JOIN groups_members gm ON m.member_id = gm.member_id
            WHERE gm.group_id = :group_id
            ORDER BY gm.join_date DESC
        ");
        $stmt->execute([':group_id' => $groupId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getMemberGroups(int $memberId): array
    {
        $stmt = $this->db->prepare("
            SELECT g.* FROM groups g
            JOIN groups_members gm ON g.group_id = gm.group_id
            WHERE gm.member_id = :member_id
            ORDER BY gm.join_date DESC
        ");
        $stmt->execute([':member_id' => $memberId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function isMemberInGroup(int $groupId, int $memberId): bool
    {
        $stmt = $this->db->prepare("
            SELECT COUNT(*) as count FROM groups_members 
            WHERE group_id = :group_id AND member_id = :member_id
        ");
        $stmt->execute([
            ':group_id' => $groupId,
            ':member_id' => $memberId
        ]);
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        return $result['count'] > 0;
    }
}
