<?php

namespace App\Exports;

use Illuminate\Contracts\View\View;
use Maatwebsite\Excel\Concerns\FromView;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Carbon\Carbon;

class MonthlyAttendanceExport implements FromView, ShouldAutoSize
{
    protected $data;
    protected $month;

    public function __construct($data, $month)
    {
        $this->data = $data;
        $this->month = $month;
    }

    public function view(): View
    {
        return view('exports.monthly_attendance', [
            'data' => $this->data,
            'month' => Carbon::parse($this->month)->translatedFormat('F Y')
        ]);
    }
}
