<?php

namespace Microfinance\Services;

use Microfinance\Entities\Member;
use Microfinance\Repositories\MemberRepository;
use Microfinance\Repositories\GroupMemberRepository;

class MemberService
{
    private $memberRepository;
    private $groupMemberRepository;

    public function __construct(
        MemberRepository $memberRepository,
        GroupMemberRepository $groupMemberRepository
    ) {
        $this->memberRepository = $memberRepository;
        $this->groupMemberRepository = $groupMemberRepository;
    }

    public function registerMember(array $data, int $createdBy): Member
    {
        $member = new Member($data);
        $member->member_no = $this->memberRepository->generateMemberNo();
        $member->created_by = $createdBy;

        return $this->memberRepository->createMember($member);
    }

    public function updateMember(int $id, array $data): Member
    {
        $member = $this->memberRepository->getMemberById($id);
        if (!$member) {
            throw new \Exception("Member not found");
        }

        $member->full_name = $data['full_name'] ?? $member->full_name;
        $member->phone = $data['phone'] ?? $member->phone;
        $member->address = $data['address'] ?? $member->address;

        $this->memberRepository->updateMember($member);
        return $member;
    }

    public function getMember(int $id): Member
    {
        $member = $this->memberRepository->getMemberById($id);
        if (!$member) {
            throw new \Exception("Member not found");
        }
        return $member;
    }

    public function getAllMembers(): array
    {
        return $this->memberRepository->getAllMembers();
    }

    public function deleteMember(int $id): bool
    {
        return $this->memberRepository->deleteMember($id);
    }

    public function addMemberToGroup(int $memberId, int $groupId): bool
    {
        if ($this->groupMemberRepository->isMemberInGroup($groupId, $memberId)) {
            throw new \Exception("Member already in this group");
        }

        $groupMember = new GroupMember([
            'group_id' => $groupId,
            'member_id' => $memberId,
            'join_date' => date('Y-m-d')
        ]);

        $this->groupMemberRepository->addMemberToGroup($groupMember);
        return true;
    }

    public function removeMemberFromGroup(int $memberId, int $groupId): bool
    {
        return $this->groupMemberRepository->removeMemberFromGroup($groupId, $memberId);
    }

    public function getMemberGroups(int $memberId): array
    {
        return $this->groupMemberRepository->getMemberGroups($memberId);
    }
}
