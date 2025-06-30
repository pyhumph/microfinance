<?php

namespace Microfinance\Entities;

class Member
{
    public $member_id;
    public $member_no;
    public $full_name;
    public $phone;
    public $address;
    public $date;
    public $created_by;
    public $created_at;

    public function __construct($data = [])
    {
        $this->member_id = $data['member_id'] ?? null;
        $this->member_no = $data['member_no'] ?? '';
        $this->full_name = $data['full_name'] ?? '';
        $this->phone = $data['phone'] ?? '';
        $this->address = $data['address'] ?? '';
        $this->date = $data['date'] ?? date('Y-m-d');
        $this->created_by = $data['created_by'] ?? null;
        $this->created_at = $data['created_at'] ?? date('Y-m-d H:i:s');
    }
}
