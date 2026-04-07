<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ShiftController;
use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\DailyAttendanceController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\PayrollController;
use App\Http\Controllers\PenaltyController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\LeaveAndHolidayController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
*/

// --- PUBLIC ROUTES (KIOSK & LOGIN) ---
Route::get('/', function () {
    return redirect()->route('attendance.kiosk');
});

// Matikan fungsi register agar orang luar tidak bisa mendaftar
Route::any('/register', function() {
    abort(404);
});

// Kiosk mode untuk layar absensi (Bisa diakses tanpa login Admin)
Route::get('/kiosk', [AttendanceController::class, 'kiosk'])->name('attendance.kiosk');
// Endpoint untuk tap kartu RFID dari Kiosk
Route::post('/attendance/tap', [AttendanceController::class, 'store'])->name('attendance.tap');


// --- AUTHENTICATED ROUTES (PANEL ADMIN) ---
Route::middleware(['auth', 'verified'])->group(function () {
    
    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Profile Settings
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Master Data (Karyawan & Shift)
    Route::resource('shifts', ShiftController::class);
    Route::resource('employees', EmployeeController::class);

    // --- MANAJEMEN HARI LIBUR & IZIN (Fitur Baru) ---
    Route::get('/holidays', [LeaveAndHolidayController::class, 'holidays'])->name('holidays.index');
    Route::post('/holidays', [LeaveAndHolidayController::class, 'storeHoliday'])->name('holidays.store');
    Route::delete('/holidays/{holiday}', [LeaveAndHolidayController::class, 'destroyHoliday'])->name('holidays.destroy');

    Route::get('/leaves', [LeaveAndHolidayController::class, 'leaves'])->name('leaves.index');
    Route::post('/leaves', [LeaveAndHolidayController::class, 'storeLeave'])->name('leaves.store');
    Route::delete('/leaves/{leave}', [LeaveAndHolidayController::class, 'destroyLeave'])->name('leaves.destroy');

    // Monitoring Absensi Harian
    Route::get('/attendance/daily', [DailyAttendanceController::class, 'index'])->name('attendance.daily');

    // Laporan & Export (Rekap Bulanan)
    Route::get('/reports/monthly', [ReportController::class, 'monthly'])->name('reports.monthly');
    Route::get('/reports/monthly/export-excel', [ReportController::class, 'exportExcel'])->name('reports.export.excel');
    Route::get('/reports/monthly/export-pdf', [ReportController::class, 'exportPdf'])->name('reports.export.pdf');
    Route::get('/reports/detail/{employee}', [ReportController::class, 'detail'])->name('reports.detail'); // Popup cetak perorangan

    // Penggajian (Payroll System)
    Route::get('/payroll', [PayrollController::class, 'index'])->name('payroll.index');

    // Konfigurasi Sistem (Denda & Penalti)
    Route::get('/penalties', [PenaltyController::class, 'index'])->name('penalties.index');
    Route::post('/penalties', [PenaltyController::class, 'update'])->name('penalties.update');
    
    // Role & Permission Management
    Route::get('/roles', [RoleController::class, 'index'])->name('roles.index');
});

require __DIR__.'/auth.php';