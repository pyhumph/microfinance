<?php

namespace Microfinance\Repositories;

use Microfinance\Entities\Member;
use PDO;

class MemberRepository
{
    private $db;

    public function __construct(PDO $db)
    {
        $this->db = $db;
    }

    public function createMember(Member $member): Member
    {
        $stmt = $this->db->prepare("
            INSERT INTO members 
            (member_no, full_name, phone, address, date, created_by) 
            VALUES (:member_no, :full_name, :phone, :address, :date, :created_by)
        ");

        $stmt->execute([
            ':member_no' => $member->member_no,
            ':full_name' => $member->full_name,
            ':phone' => $member->phone,
            ':address' => $member->address,
            ':date' => $member->date,
            ':created_by' => $member->created_by
        ]);

        $member->member_id = $this->db->lastInsertId();
        return $member;
    }

    public function getMemberById(int $id): ?Member
    {
        $stmt = $this->db->prepare("SELECT * FROM members WHERE member_id = :id");
        $stmt->execute([':id' => $id]);
        $data = $stmt->fetch(PDO::FETCH_ASSOC);
        return $data ? new Member($data) : null;
    }

    public function getMemberByNumber(string $memberNo): ?Member
    {
        $stmt = $this->db->prepare("SELECT * FROM members WHERE member_no = :member_no");
        $stmt->execute([':member_no' => $memberNo]);
        $data = $stmt->fetch(PDO::FETCH_ASSOC);
        return $data ? new Member($data) : null;
    }

    public function getAllMembers(): array
    {
        $stmt = $this->db->query("SELECT * FROM members ORDER BY created_at DESC");
        return array_map(function ($data) {
            return new Member($data);
        }, $stmt->fetchAll(PDO::FETCH_ASSOC));
    }

    public function updateMember(Member $member): bool
    {
        $stmt = $this->db->prepare("
            UPDATE members SET 
            full_name = :full_name, 
            phone = :phone, 
            address = :address
            WHERE member_id = :member_id
        ");

        return $stmt->execute([
            ':full_name' => $member->full_name,
            ':phone' => $member->phone,
            ':address' => $member->address,
            ':member_id' => $member->member_id
        ]);
    }

    public function deleteMember(int $id): bool
    {
        $stmt = $this->db->prepare("DELETE FROM members WHERE member_id = :id");
        return $stmt->execute([':id' => $id]);
    }

    public function generateMemberNo(): string
    {
        $stmt = $this->db->query("SELECT COUNT(*) as count FROM members");
        $count = $stmt->fetch(PDO::FETCH_ASSOC)['count'] + 1;
        return 'MEM' . str_pad($count, 5, '0', STR_PAD_LEFT);
    }
}
