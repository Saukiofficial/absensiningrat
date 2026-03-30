<?php

namespace App\Http\Controllers;

use App\Models\AttendanceSummary;
use Illuminate\Http\Request;
use Carbon\Carbon;
use Inertia\Inertia;

class DailyAttendanceController extends Controller
{
    /**
     * Menampilkan data absensi harian ke halaman Admin
     */
    public function index(Request $request)
    {
        // Set zona waktu ke Jakarta, jika tidak ada request tanggal, gunakan hari ini
        $date = $request->input('date', Carbon::today('Asia/Jakarta')->format('Y-m-d'));

        // Ambil data dari tabel attendance_summaries beserta relasi employee & shift
        $attendanceData = AttendanceSummary::with(['employee', 'shift'])
            ->where('date', $date)
            ->get()
            ->map(function ($summary) {
                return [
                    'id' => $summary->id,
                    // Pastikan nama karyawan dan shift ada, jika tidak beri default '-'
                    'name' => $summary->employee ? $summary->employee->name : 'Karyawan Dihapus',
                    'shift' => $summary->shift ? $summary->shift->name : '-',
                    // Format jam masuk & keluar jadi H:i (misal: 08:00)
                    'in' => $summary->check_in_time ? Carbon::parse($summary->check_in_time)->format('H:i') : '-',
                    'out' => $summary->check_out_time ? Carbon::parse($summary->check_out_time)->format('H:i') : '-',
                    
                    // MAPPING LATE KE FRONTEND
                    // Di cast ke (int) agar memastikan format number, bukan string kosong
                    'late' => (int) ($summary->late_minutes ?? 0),
                    'status' => $summary->status ?? 'UNKNOWN',
                ];
            });

        // Kirim data ke resources/js/Pages/Attendance/Daily.jsx
        return Inertia::render('Attendance/Daily', [
            'attendanceData' => $attendanceData,
            'currentDate' => $date,
        ]);
    }
}