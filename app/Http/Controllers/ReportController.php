<?php

namespace App\Http\Controllers;

use App\Models\AttendanceSummary;
use App\Models\Employee;
use Illuminate\Http\Request;
use Carbon\Carbon;
use Inertia\Inertia;
use Barryvdh\DomPDF\Facade\Pdf;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\MonthlyAttendanceExport;

class ReportController extends Controller
{
    // Konfigurasi Tarif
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

    // --- API UNTUK POPUP DETAIL ---
    public function detail(Request $request, Employee $employee)
    {
        $month = $request->input('month', Carbon::now()->format('Y-m'));
        $year = Carbon::parse($month)->year;
        $monthNum = Carbon::parse($month)->month;

        // Ambil detail harian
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
                    'shift' => $log->shift->name,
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
     * Logic Sentral Pengambilan & Perhitungan Data Bulanan
     */
    private function getMonthlyData($month)
    {
        $year = Carbon::parse($month)->year;
        $monthNum = Carbon::parse($month)->month;
        $daysInMonth = Carbon::parse($month)->daysInMonth;

        $employees = Employee::with(['shift'])->get();
        $report = [];

        foreach ($employees as $employee) {
            $summaries = AttendanceSummary::where('employee_id', $employee->id)
                ->whereYear('date', $year)
                ->whereMonth('date', $monthNum)
                ->get();

            $totalPresent = $summaries->where('is_present', true)->count();
            $totalLateFrequency = $summaries->where('is_late', true)->count();
            $totalLateMinutes = $summaries->sum('late_minutes');
            
            $totalPenalty = 0;
            $totalLateHours = 0;

            foreach ($summaries as $log) {
                if ($log->late_minutes > 0) {
                    $hours = ceil($log->late_minutes / 60);
                    $totalLateHours += $hours;
                    $dailyFine = $hours * $this->hourlyRate;
                    $totalPenalty += min($dailyFine, $this->maxDailyPenalty);
                }
            }

            $totalAlpha = $summaries->where('status', 'ALPHA')->count();
            $totalPenalty += ($totalAlpha * $this->alphaRate);

            $report[] = [
                'id' => $employee->id,
                'name' => $employee->name,
                'total_days' => $daysInMonth,
                'present' => $totalPresent,
                'late_count' => $totalLateFrequency,
                'alpha' => $totalAlpha,
                'total_late_hours' => $totalLateHours,
                'penalty' => $totalPenalty,
            ];
        }

        return $report;
    }
}