<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule; // Tambahkan import ini
use App\Services\AttendanceService; // Tambahkan import ini

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

/*
|--------------------------------------------------------------------------
| Jadwal Otomatis (Cron Job)
|--------------------------------------------------------------------------
|
| Kode ini akan dijalankan server setiap malam jam 23:55 WIB.
| Tujuannya: Membersihkan data absensi yang bolong (lupa checkout/tidak hadir).
|
*/

Schedule::call(function () {
    // Panggil Service Absensi
    $service = new AttendanceService();
    
    // 1. Cek karyawan yang sama sekali tidak tap kartu -> Set ALPHA
    $service->generateAlphaForToday();
    
    // 2. Cek karyawan yang Check In tapi lupa Check Out -> Set ALPHA (Hukuman)
    $service->handleMissingCheckOuts();
    
})->dailyAt('23:55')->timezone('Asia/Jakarta');