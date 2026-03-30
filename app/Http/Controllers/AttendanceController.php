<?php

namespace App\Http\Controllers;

use App\Models\AttendanceSummary;
use App\Models\Employee;
use App\Services\AttendanceService;
use Illuminate\Http\Request;
use Carbon\Carbon;
use Inertia\Inertia;

class AttendanceController extends Controller
{
    public function kiosk()
    {
        return Inertia::render('Attendance/Kiosk', [
            'companyName' => 'PT Ningrat Sejahtera',
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'rfid_code' => 'required|string',
        ]);

        $employee = Employee::with('shift')->where('rfid_tag', $request->rfid_code)->first();

        if (!$employee) {
            return response()->json(['status' => 'error', 'message' => 'Kartu tidak terdaftar.'], 404);
        }

        if (!$employee->shift) {
            return response()->json(['status' => 'error', 'message' => 'Shift belum diatur.'], 400);
        }

        $attendanceService = new AttendanceService();
        $photoUrl = $employee->photo ? asset('storage/' . $employee->photo) : null;
        
        // PENTING: PAKSA WAKTU JAKARTA
        // Agar jam 14:00 dibaca 14:00, bukan jam 07:00 (UTC)
        $now = Carbon::now('Asia/Jakarta');
        $todayDate = $now->format('Y-m-d');
        $currentTimeStr = $now->format('H:i:s');

        $summary = AttendanceSummary::where('employee_id', $employee->id)
            ->where('date', $todayDate)
            ->first();

        // --- SKENARIO 1: CHECK IN (MASUK) ---
        if (!$summary || $summary->check_in_time === null) {
            
            // Hitung Telat menggunakan Service Baru
            // Parameter: Jam Sekarang (String) & Jam Shift (String)
            $lateMinutes = $attendanceService->calculateLateness($currentTimeStr, $employee->shift->start_time);
            
            // Tentukan status teks
            $statusText = $lateMinutes > 0 ? 'TERLAMBAT' : 'HADIR';

            $dataToSave = [
                'employee_id' => $employee->id,
                'shift_id' => $employee->shift->id,
                'date' => $todayDate,
                'check_in_time' => $currentTimeStr,
                'late_minutes' => $lateMinutes,
                'is_late' => $lateMinutes > 0,
                'is_present' => true,
                'status' => $statusText,
                'work_duration_minutes' => 0,
            ];

            if ($summary) {
                $summary->update($dataToSave);
            } else {
                AttendanceSummary::create($dataToSave);
            }

            $msg = $lateMinutes > 0 
                ? "Terlambat {$lateMinutes} Menit!" 
                : "Selamat Pagi, {$employee->name}!";

            return response()->json([
                'status' => 'success',
                'type' => 'IN',
                'employee' => $employee->name,
                'photo' => $photoUrl,
                'time' => $now->format('H:i'),
                'message' => $msg
            ]);

        } 
        // --- SKENARIO 2: CHECK OUT (PULANG) ---
        elseif ($summary->check_out_time === null) {
            
            // Parsing jam masuk dengan Timezone Jakarta
            try {
                $lastCheckIn = Carbon::createFromFormat('H:i:s', $summary->check_in_time, 'Asia/Jakarta');
                $lastCheckIn->setDate($now->year, $now->month, $now->day);
            } catch (\Exception $e) {
                $lastCheckIn = Carbon::parse($summary->check_in_time)->timezone('Asia/Jakarta');
            }
            
            if ($lastCheckIn->diffInMinutes($now) < 1) {
                return response()->json(['status' => 'warning', 'message' => 'Anda baru saja absen.'], 429);
            }

            $summary->update(['check_out_time' => $currentTimeStr]);

            // Hitung Durasi (Potong Istirahat)
            $workDuration = $attendanceService->calculateWorkDuration($summary);
            $summary->update(['work_duration_minutes' => $workDuration]);

            return response()->json([
                'status' => 'success',
                'type' => 'OUT',
                'employee' => $employee->name,
                'photo' => $photoUrl,
                'time' => $now->format('H:i'),
                'message' => "Hati-hati di jalan, {$employee->name}!"
            ]);

        } else {
            return response()->json(['status' => 'error', 'message' => 'Sudah selesai kerja hari ini.'], 400);
        }
    }
}