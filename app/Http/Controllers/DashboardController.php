<?php

namespace App\Http\Controllers;

use App\Models\Employee;
use App\Models\AttendanceSummary;
use App\Models\Shift;
use Carbon\Carbon;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $today = Carbon::today()->format('Y-m-d');

        // 1. Statistik Utama
        $totalEmployees = Employee::count();

        $presentToday = AttendanceSummary::where('date', $today)
            ->where('is_present', true)
            ->count();

        $lateToday = AttendanceSummary::where('date', $today)
            ->where('is_late', true)
            ->count();

        // Absen Alpha (Karyawan Total - Yang Absen Hari Ini)
        // Catatan: Ini estimasi kasar sebelum cron job alpha berjalan malam hari
        $alphaToday = $totalEmployees - $presentToday;

        // 2. Aktivitas Terbaru (5 Terakhir)
        $recentActivities = AttendanceSummary::with(['employee', 'shift'])
            ->where('date', $today)
            ->where('is_present', true)
            ->orderBy('updated_at', 'desc')
            ->take(5)
            ->get()
            ->map(function ($log) {
                return [
                    'id' => $log->id,
                    'employee' => $log->employee->name,
                    'status' => $log->status, // HADIR, TERLAMBAT, dll
                    'time' => $log->check_out_time ? "Out: {$log->check_out_time}" : "In: {$log->check_in_time}",
                    'shift' => $log->shift->name,
                ];
            });

        return Inertia::render('Dashboard', [
            'stats' => [
                'total_employees' => $totalEmployees,
                'present_today' => $presentToday,
                'late_today' => $lateToday,
                'alpha_today' => max(0, $alphaToday),
            ],
            'recent_activities' => $recentActivities
        ]);
    }
}
