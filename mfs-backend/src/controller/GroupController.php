<?php

namespace Microfinance\Controllers;

use Microfinance\Services\GroupService;
use Microfinance\Entities\Group;

class GroupController
{
    private $groupService;

    public function __construct(GroupService $groupService)
    {
        $this->groupService = $groupService;
    }

    public function createGroup($request)
    {
        try {
            $createdBy = $request['user_id'] ?? 1; // In a real app, get from auth
            $group = $this->groupService->createGroup($request, $createdBy);

            return [
                'success' => true,
                'data' => $group,
                'message' => 'Group created successfully'
            ];
        } catch (\Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }

    public function updateGroup($id, $request)
    {
        try {
            $group = $this->groupService->updateGroup($id, $request);

            return [
                'success' => true,
                'data' => $group,
                'message' => 'Group updated successfully'
            ];
        } catch (\Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }

    public function getGroup($id)
    {
        try {
            $group = $this->groupService->getGroup($id);
            $members = $this->groupService->getGroupMembers($id);

            return [
                'success' => true,
                'data' => [
                    'group' => $group,
                    'members' => $members
                ]
            ];
        } catch (\Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }

    public function getAllGroups()
    {
        try {
            $groups = $this->groupService->getAllGroups();

            return [
                'success' => true,
                'data' => $groups
            ];
        } catch (\Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }

    public function deleteGroup($id)
    {
        try {
            $this->groupService->deleteGroup($id);

            return [
                'success' => true,
                'message' => 'Group deleted successfully'
            ];
        } catch (\Exception $e) {
            return [
                'success' => false,
                'message' => $e->getMessage()
            ];
        }
    }

    public function addMemberToGroup($groupId, $memberId)
    {
        try {
            $this->groupService->addMemberToGroup($groupId, $memberId);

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

    public function removeMemberFromGroup($groupId, $memberId)
    {
        try {
            $this->groupService->removeMemberFromGroup($groupId, $memberId);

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
