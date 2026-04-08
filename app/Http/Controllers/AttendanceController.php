<?php

namespace App\Http\Controllers;

use App\Models\AttendanceSummary;
use App\Models\Employee;
use App\Models\Holiday; 
use App\Models\Leave; 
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

        // PENTING: PAKSA WAKTU JAKARTA
        $now = Carbon::now('Asia/Jakarta');
        $todayDate = $now->format('Y-m-d');
        $currentTimeStr = $now->format('H:i:s');

        // ========================================================
        // 1. CEK HARI MINGGU (BLOKIR ABSENSI SEMUA ORANG TANPA KECUALI)
        // ========================================================
        if ($now->isSunday()) {
            return response()->json([
                'status' => 'error', 
                'message' => 'Hari ini adalah hari Minggu (Libur). Mesin absensi dinonaktifkan untuk semua.'
            ], 403);
        }

        // ========================================================
        // 2. CEK HARI LIBUR NASIONAL (KECUALI TEKNISI/PIKET YANG DIIZINKAN)
        // ========================================================
        if (!$employee->can_work_on_holidays) {
            // Cek Hari Libur Nasional di database
            $holiday = Holiday::where('holiday_date', $todayDate)->first();
            if ($holiday) {
                return response()->json([
                    'status' => 'error', 
                    'message' => "Libur Nasional: {$holiday->name}. Mesin absensi dinonaktifkan."
                ], 403);
            }
        }

        // ========================================================
        // 3. CEK STATUS IZIN/CUTI/SAKIT (BLOKIR ABSENSI INDIVIDU)
        // ========================================================
        $leave = Leave::where('employee_id', $employee->id)
            ->where('start_date', '<=', $todayDate)
            ->where('end_date', '>=', $todayDate)
            ->where('status', 'APPROVED')
            ->first();

        if ($leave) {
            return response()->json([
                'status' => 'error', 
                'message' => "Anda terdaftar sedang {$leave->type} hari ini. Silakan istirahat di rumah."
            ], 403);
        }

        $attendanceService = new AttendanceService();
        $photoUrl = $employee->photo ? asset('storage/' . $employee->photo) : null;
        
        $summary = AttendanceSummary::where('employee_id', $employee->id)
            ->where('date', $todayDate)
            ->first();

        // --- SKENARIO 1: CHECK IN (MASUK) ---
        if (!$summary || $summary->check_in_time === null) {
            
            // Hitung Telat menggunakan Service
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
            
            // Pengecekan cegah double-tap beruntun (1 Menit)
            try {
                $lastCheckIn = Carbon::createFromFormat('H:i:s', $summary->check_in_time, 'Asia/Jakarta');
                $lastCheckIn->setDate($now->year, $now->month, $now->day);
            } catch (\Exception $e) {
                $lastCheckIn = Carbon::parse($summary->check_in_time)->timezone('Asia/Jakarta');
            }
            
            if ($lastCheckIn->diffInMinutes($now) < 1) {
                return response()->json(['status' => 'warning', 'message' => 'Anda baru saja absen masuk.'], 429);
            }

            // ========================================================
            // 4. BLOKIR ABSEN PULANG SEBELUM WAKTUNYA (EARLY LEAVE)
            // ========================================================
            try {
                // Konversi Jam Shift ke waktu riil hari ini
                $shiftStartTime = Carbon::parse($employee->shift->start_time, 'Asia/Jakarta')->setDate($now->year, $now->month, $now->day);
                $shiftEndTime = Carbon::parse($employee->shift->end_time, 'Asia/Jakarta')->setDate($now->year, $now->month, $now->day);
                
                // Jika shift malam (contoh masuk 22:00, pulang 06:00 pagi besoknya)
                if ($shiftEndTime->lt($shiftStartTime)) {
                    $shiftEndTime->addDay();
                }

                // Berikan toleransi buka mesin absen pulang 15 menit sebelum jam shift usai
                // Contoh: Shift bubar 22:00, jam 21:45 sudah boleh absen pulang
                $allowedCheckOutTime = $shiftEndTime->copy()->subMinutes(15);

                if ($now->lt($allowedCheckOutTime)) {
                    $formattedEndTime = $shiftEndTime->format('H:i');
                    return response()->json([
                        'status' => 'error', 
                        'message' => "Belum waktunya pulang! Shift Anda berakhir jam {$formattedEndTime}."
                    ], 403);
                }
            } catch (\Exception $e) {
                // Lanjutkan saja jika format waktu di shift ada yang salah/kosong agar tidak crash
            }

            // Simpan Data Kepulangan
            $summary->update(['check_out_time' => $currentTimeStr]);

            // Hitung Durasi Kerja (Potong Istirahat)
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