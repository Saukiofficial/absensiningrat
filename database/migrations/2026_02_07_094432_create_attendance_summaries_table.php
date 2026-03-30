<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('attendance_summaries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('employee_id')->constrained('employees')->cascadeOnDelete();
            $table->foreignId('shift_id')->constrained('shifts');

            $table->date('date'); // Tanggal kerja (bukan timestamp)

            $table->time('check_in_time')->nullable();
            $table->time('check_out_time')->nullable();

            // Kolom Perhitungan (Semua dalam MENIT untuk akurasi)
            $table->integer('late_minutes')->default(0);       // Telat masuk
            $table->integer('early_leave_minutes')->default(0); // Pulang cepat
            $table->integer('work_duration_minutes')->default(0); // Total kerja efektif

            // Status Flag
            $table->boolean('is_late')->default(false);
            $table->boolean('is_present')->default(false); // True jika scan masuk

            $table->timestamps();

            // Constraint: 1 Karyawan = 1 Rekap per Hari
            $table->unique(['employee_id', 'date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attendance_summaries');
    }
};
