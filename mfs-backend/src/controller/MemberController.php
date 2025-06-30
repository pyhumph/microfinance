<?php

namespace Microfinance\Controllers;

use Microfinance\Services\MemberService;
use Microfinance\Services\GroupService;
use Microfinance\Entities\Member;

class MemberController
{
    private $memberService;
    private $groupService;

    public function __construct(MemberService $memberService, GroupService $groupService)
    {
        $this->memberService = $memberService;
        $this->groupService = $groupService;
    }

    public function registerMember($request)
    {
        try {
            $createdBy = $request['user_id'] ?? 1; // In a real app, get from auth
            $member = $this->memberService->registerMember($request, $createdBy);

            return [
                'success' => true,
                'data' => $member,
                'message' => 'Member registered successfully'
            ];
        } catch (\Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }

    public function updateMember($id, $request)
    {
        try {
            $member = $this->memberService->updateMember($id, $request);

            return [
                'success' => true,
                'data' => $member,
                'message' => 'Member updated successfully'
            ];
        } catch (\Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }

    public function getMember($id)
    {
        try {
            $member = $this->memberService->getMember($id);
            $groups = $this->memberService->getMemberGroups($id);

            return [
                'success' => true,
                'data' => [
                    'member' => $member,
                    'groups' => $groups
                ]
            ];
        } catch (\Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }

    public function getAllMembers()
    {
        try {
            $members = $this->memberService->getAllMembers();

            return [
                'success' => true,
                'data' => $members
            ];
        } catch (\Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }

    public function deleteMember($id)
    {
        try {
            $this->memberService->deleteMember($id);

            return [
                'success' => true,
                'message' => 'Member deleted successfully'
            ];
        } catch (\Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }

    public function addMemberToGroup($memberId, $groupId)
    {
        try {
            $this->memberService->addMemberToGroup($memberId, $groupId);

            return [
                'success' => true,
                'message' => 'Member added to group successfully'
            ];
        } catch (\Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }

    public function removeMemberFromGroup($memberId, $groupId)
    {
        try {
            $this->memberService->removeMemberFromGroup($memberId, $groupId);

            return [
                'success' => true,
                'message' => 'Member removed from group successfully'
            ];
        } catch (\Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }
}
