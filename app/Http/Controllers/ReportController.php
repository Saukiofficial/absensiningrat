<?php

namespace App\Http\Controllers;

use App\Models\AttendanceSummary;
use App\Models\Employee;
use App\Models\Holiday;
use Illuminate\Http\Request;
use Carbon\Carbon;
use Inertia\Inertia;
use Barryvdh\DomPDF\Facade\Pdf;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\MonthlyAttendanceExport;

class ReportController extends Controller
{
    protected $hourlyRate = 12019;
    protected $alphaRate = 50000;
    protected $maxDailyPenalty = 50000;

    public function monthly(Request $request)
    {
        $month = $request->input('month', Carbon::now()->format('Y-m'));
        $data = $this->getMonthlyData($month);

        return Inertia::render('Reports/Monthly', [
            'report_data' => $data,
            'current_month' => $month,
        ]);
    }

    public function detail(Request $request, Employee $employee)
    {
        $month = $request->input('month', Carbon::now()->format('Y-m'));
        $year = Carbon::parse($month)->year;
        $monthNum = Carbon::parse($month)->month;

        $summaries = AttendanceSummary::with('shift')
            ->where('employee_id', $employee->id)
            ->whereYear('date', $year)
            ->whereMonth('date', $monthNum)
            ->orderBy('date', 'asc')
            ->get()
            ->map(function ($log) {
                return [
                    'date' => Carbon::parse($log->date)->translatedFormat('d F Y'),
                    'day' => Carbon::parse($log->date)->translatedFormat('l'),
                    'in' => $log->check_in_time ? Carbon::parse($log->check_in_time)->format('H:i') : '-',
                    'out' => $log->check_out_time ? Carbon::parse($log->check_out_time)->format('H:i') : '-',
                    'shift' => $log->shift->name ?? '-',
                    'status' => $log->status,
                    'late' => $log->late_minutes,
                    'penalty' => $this->calculateDailyPenalty($log->late_minutes, $log->status)
                ];
            });

        return response()->json([
            'employee' => $employee,
            'month_label' => Carbon::parse($month)->translatedFormat('F Y'),
            'summaries' => $summaries,
            'total_penalty' => $summaries->sum('penalty')
        ]);
    }

    private function calculateDailyPenalty($minutes, $status)
    {
        if ($status === 'ALPHA') return $this->alphaRate;
        if (in_array($status, ['IZIN', 'SAKIT', 'CUTI', 'LIBUR'])) return 0;
        
        if ($minutes > 0) {
            $hours = ceil($minutes / 60);
            $fine = $hours * $this->hourlyRate;
            return min($fine, $this->maxDailyPenalty);
        }
        return 0;
    }

    public function exportExcel(Request $request)
    {
        $month = $request->input('month', Carbon::now()->format('Y-m'));
        $data = $this->getMonthlyData($month);
        return Excel::download(new MonthlyAttendanceExport($data, $month), "Laporan_Absensi_{$month}.xlsx");
    }

    public function exportPdf(Request $request)
    {
        $month = $request->input('month', Carbon::now()->format('Y-m'));
        $data = $this->getMonthlyData($month);
        $pdf = Pdf::loadView('exports.monthly_attendance', [
            'data' => $data,
            'month' => Carbon::parse($month)->translatedFormat('F Y')
        ]);
        return $pdf->download("Laporan_Absensi_{$month}.pdf");
    }

    /**
     * LOGIKA SENTRAL PENGHITUNGAN BULANAN (SANGAT KRUSIAL)
     */
    private function getMonthlyData($month)
    {
        $year = Carbon::parse($month)->year;
        $monthNum = Carbon::parse($month)->month;
        $daysInMonth = Carbon::parse($month)->daysInMonth;

        // 1. HITUNG HARI MINGGU (Libur Mutlak)
        $sundays = 0;
        for ($i = 1; $i <= $daysInMonth; $i++) {
            if (Carbon::createFromDate($year, $monthNum, $i)->isSunday()) {
                $sundays++;
            }
        }

        // 2. AMBIL DATA HARI LIBUR NASIONAL
        $holidays = Holiday::whereYear('holiday_date', $year)
            ->whereMonth('holiday_date', $monthNum)
            ->get();

        $holidayCount = 0;
        $holidayDates = [];
        foreach ($holidays as $holiday) {
            // Jangan hitung dobel jika tanggal merahnya pas hari minggu
            if (!Carbon::parse($holiday->holiday_date)->isSunday()) {
                $holidayCount++;
                $holidayDates[] = Carbon::parse($holiday->holiday_date)->format('Y-m-d');
            }
        }

        // Hari kerja standar (Tanpa Minggu)
        $baseWorkingDays = $daysInMonth - $sundays;

        $employees = Employee::with(['shift'])->get();
        $report = [];

        foreach ($employees as $employee) {
            $summaries = AttendanceSummary::where('employee_id', $employee->id)
                ->whereYear('date', $year)
                ->whereMonth('date', $monthNum)
                ->get();

            // ===============================================================
            // LOGIKA DINAMIS: TARGET HARI EFEKTIF PER KARYAWAN (PENJADWALAN EKSPLISIT)
            // ===============================================================
            
            // Step A: Potong semua libur nasional secara default
            $employeeTargetDays = $baseWorkingDays - $holidayCount;

            // Step B: Tambahkan target jika dia teknisi dan dijadwalkan masuk di tanggal merah tertentu
            if ($employee->can_work_on_holidays && !empty($employee->assigned_holidays)) {
                
                // Pastikan formatnya array
                $assignedHolidays = is_array($employee->assigned_holidays) 
                    ? $employee->assigned_holidays 
                    : json_decode($employee->assigned_holidays, true) ?? [];

                foreach ($assignedHolidays as $assignedDate) {
                    // Jika tanggal tugasnya jatuh pada bulan yang direkap ini (termasuk di array $holidayDates)
                    if (in_array($assignedDate, $holidayDates)) {
                        $employeeTargetDays++; // Target kerjanya nambah 1 karena dia diwajibkan masuk
                    }
                }
            }

            // Hitung statistik aktual yang dia kerjakan
            $totalPresent = $summaries->where('is_present', true)->count();
            $totalLateFrequency = $summaries->where('is_late', true)->count();
            $totalAlpha = $summaries->where('status', 'ALPHA')->count();
            $totalIzin = $summaries->where('status', 'IZIN')->count();
            $totalSakit = $summaries->where('status', 'SAKIT')->count();
            $totalCuti = $summaries->where('status', 'CUTI')->count();
            
            $totalPenalty = 0;
            $totalLateHours = 0;

            foreach ($summaries as $log) {
                if (!in_array($log->status, ['IZIN', 'SAKIT', 'CUTI', 'LIBUR'])) {
                    if ($log->late_minutes > 0) {
                        $hours = ceil($log->late_minutes / 60);
                        $totalLateHours += $hours;
                        $dailyFine = $hours * $this->hourlyRate;
                        $totalPenalty += min($dailyFine, $this->maxDailyPenalty);
                    }
                }
            }

            $totalPenalty += ($totalAlpha * $this->alphaRate);

            $report[] = [
                'id' => $employee->id,
                'name' => $employee->name,
                'total_days' => max(0, $employeeTargetDays), // PENYEBUT/TARGET HARI KERJA YANG AKURAT DAN PASTI
                'present' => $totalPresent,
                'late_count' => $totalLateFrequency,
                'alpha' => $totalAlpha,
                'izin' => $totalIzin,     
                'sakit' => $totalSakit,   
                'cuti' => $totalCuti,     
                'total_late_hours' => $totalLateHours,
                'penalty' => $totalPenalty,
            ];
        }

        return $report;
    }
}