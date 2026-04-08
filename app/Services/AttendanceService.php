<?php

namespace App\Services;

use App\Models\AttendanceSummary;
use App\Models\Employee;
use App\Models\Holiday;
use App\Models\Leave;
use Carbon\Carbon;

class AttendanceService
{
    public function calculateLateness($clockInTimeStr, $shiftStartTimeStr)
    {
        $clockInMinutes = $this->timeToMinutes($clockInTimeStr);
        $shiftMinutes = $this->timeToMinutes($shiftStartTimeStr);

        if ($clockInMinutes <= $shiftMinutes) return 0;
        
        $diffMinutes = $clockInMinutes - $shiftMinutes;
        if ($diffMinutes <= 15) return 0;

        return (int) $diffMinutes;
    }

    private function timeToMinutes($timeStr)
    {
        if (!$timeStr) return 0;
        $parts = explode(':', $timeStr);
        $hours = isset($parts[0]) ? (int)$parts[0] : 0;
        $minutes = isset($parts[1]) ? (int)$parts[1] : 0;
        return ($hours * 60) + $minutes;
    }

    public function calculateWorkDuration(AttendanceSummary $summary)
    {
        if (!$summary->check_in_time || !$summary->check_out_time || !$summary->shift) return 0;

        $clockIn = Carbon::parse($summary->check_in_time)->timezone('Asia/Jakarta');
        $clockOut = Carbon::parse($summary->check_out_time)->timezone('Asia/Jakarta');
        
        $now = Carbon::now('Asia/Jakarta');
        $clockIn->setDate($now->year, $now->month, $now->day);
        $clockOut->setDate($now->year, $now->month, $now->day);

        if ($clockOut->lt($clockIn)) $clockOut->addDay();

        $grossMinutes = $clockOut->diffInMinutes($clockIn);
        $breakDuration = $summary->shift->break_duration ?? 0;

        if ($grossMinutes > 240 && $breakDuration > 0) {
            $netMinutes = $grossMinutes - $breakDuration;
        } else {
            $netMinutes = $grossMinutes;
        }

        return max(0, $netMinutes);
    }

    /**
     * GENERATE ALPHA (Cronjob) DENGAN PENGECEKAN LIBUR & IZIN & MINGGU
     */
    public function generateAlphaForToday()
    {
        $todayCarbon = Carbon::today('Asia/Jakarta');
        $today = $todayCarbon->format('Y-m-d');
        
        // Cek apakah hari ini Hari Libur Nasional atau Hari Minggu
        $isHoliday = Holiday::where('holiday_date', $today)->exists();
        $isSunday = $todayCarbon->isSunday();
        
        $allEmployeeIds = Employee::where('is_active', true)->pluck('id');
        $presentEmployeeIds = AttendanceSummary::where('date', $today)->pluck('employee_id');
        
        // Cari karyawan yang aktif tapi belum absen hari ini
        $absentEmployeeIds = $allEmployeeIds->diff($presentEmployeeIds);

        foreach ($absentEmployeeIds as $employeeId) {
            $employee = Employee::with('shift')->find($employeeId);
            if (!$employee || !$employee->shift) continue;

            // Cek apakah sedang izin/cuti
            $leave = Leave::where('employee_id', $employeeId)
                ->where('start_date', '<=', $today)
                ->where('end_date', '>=', $today)
                ->where('status', 'APPROVED')
                ->first();

            // Tentukan Status untuk yang mangkir
            if ($leave) {
                $status = $leave->type; // 'IZIN', 'SAKIT', atau 'CUTI'
            } elseif ($isSunday) {
                // Hari Minggu pasti libur untuk semua (termasuk teknisi jika dia tidak absen)
                $status = 'LIBUR';
            } elseif ($isHoliday) {
                // Hari Libur Nasional
                // Jika dia teknisi (boleh masuk libur) tapi kenyataannya dia tidak masuk (mungkin jadwal piketnya libur)
                // maka dia tetap dicatat sebagai LIBUR, bukan ALPHA.
                $status = 'LIBUR';
            } else {
                $status = 'ALPHA'; // Jika hari kerja biasa dan tidak ada izin = Alpha
            }

            AttendanceSummary::updateOrCreate(
                ['employee_id' => $employeeId, 'date' => $today],
                [
                    'shift_id' => $employee->shift->id,
                    'check_in_time' => null,
                    'check_out_time' => null,
                    'late_minutes' => 0,
                    'work_duration_minutes' => 0,
                    'is_late' => false,
                    'is_present' => false,
                    'status' => $status
                ]
            );
        }
    }

    public function handleMissingCheckOuts()
    {
        $today = Carbon::today('Asia/Jakarta')->format('Y-m-d');

        $incomplete = AttendanceSummary::where('date', $today)
            ->whereNotNull('check_in_time')
            ->whereNull('check_out_time')
            ->get();

        foreach ($incomplete as $item) {
            $item->update(['status' => 'ALPHA', 'is_present' => false]);
        }
    }
}