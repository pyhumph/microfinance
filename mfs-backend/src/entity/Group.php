<?php

namespace Microfinance\Entities;

class Group
{
    public $group_id;
    public $group_no;
    public $group_name;
    public $member_no;
    public $created_by;
    public $date;
    public $created_at;

    public function __construct($data = [])
    {
        $this->group_id = $data['group_id'] ?? null;
        $this->group_no = $data['group_no'] ?? '';
        $this->group_name = $data['group_name'] ?? '';
        $this->member_no = $data['member_no'] ?? '';
        $this->created_by = $data['created_by'] ?? null;
        $this->date = $data['date'] ?? date('Y-m-d');
        $this->created_at = $data['created_at'] ?? date('Y-m-d H:i:s');
    }
}
