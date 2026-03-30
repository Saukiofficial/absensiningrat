<?php

namespace App\Http\Controllers;

use App\Models\Employee;
use App\Models\AttendanceSummary;
use Illuminate\Http\Request;
use Carbon\Carbon;
use Inertia\Inertia;

class PayrollController extends Controller
{
    // Konfigurasi Denda (Idealnya ambil dari DB Settings)
    protected $hourlyRate = 12019; // Denda Telat Per Jam
    protected $maxDailyPenalty = 50000; // Max Denda Telat Harian
    protected $alphaFine = 50000; // Denda Alpha

    public function index(Request $request)
    {
        $month = $request->input('month', Carbon::now()->format('Y-m'));
        $year = Carbon::parse($month)->year;
        $monthNum = Carbon::parse($month)->month;

        $employees = Employee::where('is_active', true)->get();

        $payrollData = $employees->map(function ($emp) use ($year, $monthNum) {

            // 1. Hitung Denda Keterlambatan
            $summaries = AttendanceSummary::where('employee_id', $emp->id)
                ->whereYear('date', $year)
                ->whereMonth('date', $monthNum)
                ->get();

            $totalLatePenalty = 0;
            $lateCount = 0;
            $alphaCount = 0;

            foreach ($summaries as $log) {
                // Hitung Telat
                if ($log->is_late && $log->late_minutes > 0) {
                    $lateCount++;
                    // Rumus: Ceil(menit/60) * Tarif
                    $hours = ceil($log->late_minutes / 60);
                    $fine = $hours * $this->hourlyRate;
                    // Capping max harian
                    $totalLatePenalty += min($fine, $this->maxDailyPenalty);
                }

                // Hitung Alpha (Dari status yang sudah digenerate cronjob)
                if ($log->status === 'ALPHA') {
                    $alphaCount++;
                }
            }

            // 2. Hitung Denda Alpha
            $totalAlphaPenalty = $alphaCount * $this->alphaFine;

            // 3. Total Potongan
            $totalDeduction = $totalLatePenalty + $totalAlphaPenalty;

            // 4. Take Home Pay (Gaji Pokok - Potongan)
            $netSalary = $emp->base_salary - $totalDeduction;

            return [
                'id' => $emp->id,
                'name' => $emp->name,
                'position' => $emp->position,
                'base_salary' => $emp->base_salary,
                'late_count' => $lateCount,
                'alpha_count' => $alphaCount,
                'total_deduction' => $totalDeduction,
                'net_salary' => max(0, $netSalary),
            ];
        });

        return Inertia::render('Payroll/Index', [
            'payrollData' => $payrollData,
            'currentMonth' => $month
        ]);
    }
}
