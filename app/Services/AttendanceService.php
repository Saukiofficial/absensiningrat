<?php

namespace App\Services;

use App\Models\AttendanceSummary;
use App\Models\Employee;
use Carbon\Carbon;

class AttendanceService
{
    /**
     * Hitung Keterlambatan (Metode Matematika Murni)
     * Menghindari bug timezone/parsing Carbon.
     */
    public function calculateLateness($clockInTimeStr, $shiftStartTimeStr)
    {
        // Ubah jam "14:21:00" menjadi total menit (861)
        $clockInMinutes = $this->timeToMinutes($clockInTimeStr);
        $shiftMinutes = $this->timeToMinutes($shiftStartTimeStr);

        // Jika jam masuk <= jam shift -> Tidak Telat
        if ($clockInMinutes <= $shiftMinutes) {
            return 0;
        }

        // Hitung selisih
        $diffMinutes = $clockInMinutes - $shiftMinutes;

        // Toleransi 15 Menit
        if ($diffMinutes <= 15) {
            return 0;
        }

        return (int) $diffMinutes;
    }

    /**
     * Helper: Konversi String Jam ke Menit (dari 00:00)
     */
    private function timeToMinutes($timeStr)
    {
        if (!$timeStr) return 0;
        
        // Pecah string "14:21:00" atau "14:21"
        $parts = explode(':', $timeStr);
        
        $hours = isset($parts[0]) ? (int)$parts[0] : 0;
        $minutes = isset($parts[1]) ? (int)$parts[1] : 0;
        
        return ($hours * 60) + $minutes;
    }

    /**
     * Menghitung Durasi Kerja Bersih
     */
    public function calculateWorkDuration(AttendanceSummary $summary)
    {
        if (!$summary->check_in_time || !$summary->check_out_time || !$summary->shift) {
            return 0;
        }

        // Gunakan Carbon untuk durasi kerja (karena mungkin lintas hari)
        // Paksa Timezone Jakarta
        $clockIn = Carbon::parse($summary->check_in_time)->timezone('Asia/Jakarta');
        $clockOut = Carbon::parse($summary->check_out_time)->timezone('Asia/Jakarta');
        
        // Fix: Pastikan tanggalnya benar untuk durasi
        $now = Carbon::now('Asia/Jakarta');
        $clockIn->setDate($now->year, $now->month, $now->day);
        $clockOut->setDate($now->year, $now->month, $now->day);

        // Handle Shift Lintas Hari
        if ($clockOut->lt($clockIn)) {
            $clockOut->addDay();
        }

        $grossMinutes = $clockOut->diffInMinutes($clockIn);
        $breakDuration = $summary->shift->break_duration ?? 0;

        // Auto Break Logic
        if ($grossMinutes > 240 && $breakDuration > 0) {
            $netMinutes = $grossMinutes - $breakDuration;
        } else {
            $netMinutes = $grossMinutes;
        }

        return max(0, $netMinutes);
    }

  
    public function generateAlphaForToday()
    {
        $today = Carbon::today('Asia/Jakarta')->format('Y-m-d');
        
        $allEmployeeIds = Employee::where('is_active', true)->pluck('id');
        $presentEmployeeIds = AttendanceSummary::where('date', $today)->pluck('employee_id');
        $absentEmployeeIds = $allEmployeeIds->diff($presentEmployeeIds);

        foreach ($absentEmployeeIds as $employeeId) {
            $employee = Employee::with('shift')->find($employeeId);
            
            if ($employee && $employee->shift) {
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
                        'status' => 'ALPHA'
                    ]
                );
            }
        }
    }

    /**
     * HANDLE LUPA PULANG (Cronjob)
     */
    public function handleMissingCheckOuts()
    {
        $today = Carbon::today('Asia/Jakarta')->format('Y-m-d');

        $incomplete = AttendanceSummary::where('date', $today)
            ->whereNotNull('check_in_time')
            ->whereNull('check_out_time')
            ->get();

        foreach ($incomplete as $item) {
            $item->update([
                'status' => 'ALPHA',
                'is_present' => false
            ]);
        }
    }
}