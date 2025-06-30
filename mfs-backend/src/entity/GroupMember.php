<?php

namespace Microfinance\Entities;

class GroupMember
{
    public $groups_members_id;
    public $group_id;
    public $member_id;
    public $join_date;

    public function __construct($data = [])
    {
        $this->groups_members_id = $data['groups_members_id'] ?? null;
        $this->group_id = $data['group_id'] ?? null;
        $this->member_id = $data['member_id'] ?? null;
        $this->join_date = $data['join_date'] ?? date('Y-m-d');
    }
}
