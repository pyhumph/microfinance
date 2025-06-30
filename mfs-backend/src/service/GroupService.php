<?php

namespace Microfinance\Services;

use Microfinance\Entities\Group;
use Microfinance\Repositories\GroupRepository;
use Microfinance\Repositories\MemberRepository;
use Microfinance\Repositories\GroupMemberRepository;

class GroupService
{
    private $groupRepository;
    private $memberRepository;
    private $groupMemberRepository;

    public function __construct(
        GroupRepository $groupRepository,
        MemberRepository $memberRepository,
        GroupMemberRepository $groupMemberRepository
    ) {
        $this->groupRepository = $groupRepository;
        $this->memberRepository = $memberRepository;
        $this->groupMemberRepository = $groupMemberRepository;
    }

    public function createGroup(array $data, int $createdBy): Group
    {
        $group = new Group($data);
        $group->group_no = $this->groupRepository->generateGroupNo();
        $group->created_by = $createdBy;

        return $this->groupRepository->createGroup($group);
    }

    public function updateGroup(int $id, array $data): Group
    {
        $group = $this->groupRepository->getGroupById($id);
        if (!$group) {
            throw new \Exception("Group not found");
        }

        $group->group_name = $data['group_name'] ?? $group->group_name;
        $group->member_no = $data['member_no'] ?? $group->member_no;

        $this->groupRepository->updateGroup($group);
        return $group;
    }

    public function getGroup(int $id): Group
    {
        $group = $this->groupRepository->getGroupById($id);
        if (!$group) {
            throw new \Exception("Group not found");
        }
        return $group;
    }

    public function getAllGroups(): array
    {
        return $this->groupRepository->getAllGroups();
    }

    public function deleteGroup(int $id): bool
    {
        return $this->groupRepository->deleteGroup($id);
    }

    public function getGroupMembers(int $groupId): array
    {
        return $this->groupMemberRepository->getGroupMembers($groupId);
    }

    public function addMemberToGroup(int $groupId, int $memberId): bool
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

    public function removeMemberFromGroup(int $groupId, int $memberId): bool
    {
        return $this->groupMemberRepository->removeMemberFromGroup($groupId, $memberId);
    }
}
