<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('attendance_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('employee_id')->constrained('employees')->cascadeOnDelete();

            // Tipe Scan: IN (Masuk/Balik Istirahat) atau OUT (Pulang/Mulai Istirahat)
            // Logic menentukan IN/OUT ada di Service Class nanti.
            $table->enum('type', ['check_in', 'check_out']);

            $table->timestamp('scanned_at'); // Waktu presisi scan

            // IP Address atau ID Mesin (opsional, untuk security)
            $table->string('device_info')->nullable();

            $table->timestamps();

            // Indexing agar query history cepat
            $table->index(['employee_id', 'scanned_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attendance_logs');
    }
};
