<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ShiftController;
use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\DailyAttendanceController;
use App\Http\Controllers\PenaltyController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\PayrollController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/

// --- PUBLIC ROUTES (KIOSK & LOGIN) ---

// 1. Redirect Halaman Utama langsung ke Kiosk Mode
// Agar mesin absen tinggal buka root url (http://ip-server/) langsung masuk Kiosk.
Route::get('/', function () {
    return redirect()->route('attendance.kiosk');
});

// 2. Matikan Halaman Register (Security)
// Mencegah orang luar mendaftar akun baru sembarangan.
Route::any('/register', function() {
    abort(404);
});

// 3. Mode Kiosk (Standalone - Tanpa Login Admin)
Route::get('/kiosk', [AttendanceController::class, 'kiosk'])->name('attendance.kiosk');

// 4. Endpoint Absensi (RFID)
// PENTING: Route ini HARUS di luar middleware 'auth' agar kiosk bisa mengirim data tap tanpa login session
Route::post('/attendance/tap', [AttendanceController::class, 'store'])->name('attendance.tap');


// --- AUTHENTICATED ROUTES (PANEL ADMIN) ---
Route::middleware(['auth', 'verified'])->group(function () {
    
    // Dashboard (Real-time Statistik)
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Profile (Breeze Default)
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Master Data
    Route::resource('shifts', ShiftController::class);
    Route::resource('employees', EmployeeController::class);
    
    // Halaman Monitoring Absensi Harian (Admin)
    Route::get('/attendance/daily', [DailyAttendanceController::class, 'index'])->name('attendance.daily');

    // Laporan & Export
    Route::get('/reports/monthly', [ReportController::class, 'monthly'])->name('reports.monthly');
    Route::get('/reports/monthly/export-excel', [ReportController::class, 'exportExcel'])->name('reports.export.excel');
    Route::get('/reports/monthly/export-pdf', [ReportController::class, 'exportPdf'])->name('reports.export.pdf');
    
    // [BARU] Route Detail JSON untuk Popup Laporan Perorangan (Step Terakhir)
    Route::get('/reports/detail/{employee}', [ReportController::class, 'detail'])->name('reports.detail');

    // Penggajian (Payroll System)
    Route::get('/payroll', [PayrollController::class, 'index'])->name('payroll.index');

    // Konfigurasi Denda & Penalti
    Route::get('/penalties', [PenaltyController::class, 'index'])->name('penalties.index');
    Route::post('/penalties', [PenaltyController::class, 'update'])->name('penalties.update');
    
    // Role & Permission (User Management)
    Route::get('/roles', [RoleController::class, 'index'])->name('roles.index');
});

require __DIR__.'/auth.php';