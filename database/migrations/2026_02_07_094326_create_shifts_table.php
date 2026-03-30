<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('shifts', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // Contoh: "Shift Pagi", "Shift Malam"
            $table->time('start_time'); // Jam masuk (08:00)
            $table->time('end_time');   // Jam pulang (17:00)

            // Logic Auto Break (Istirahat Otomatis)
            // Sistem akan mendeteksi jika scan terjadi di antara jam ini
            $table->time('break_start')->nullable();
            $table->time('break_end')->nullable();

            // Logic Penalti
            $table->integer('late_tolerance_minutes')->default(0); // Toleransi telat (menit)
            $table->integer('early_leave_tolerance_minutes')->default(0); // Toleransi pulang cepat

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('shifts');
    }
};
