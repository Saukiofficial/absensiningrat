<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('employees', function (Blueprint $table) {
            $table->id();

            // Relasi ke User (Nullable, karena buruh pabrik mungkin tidak login web)
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();

            // Relasi ke Shift (WAJIB: Logic absensi butuh acuan jam kerja)
            $table->foreignId('shift_id')->constrained('shifts')->restrictOnDelete();

            $table->string('code')->unique(); // NIK / Employee ID
            $table->string('name');
            $table->string('rfid_tag')->unique()->nullable(); // UID dari kartu RFID
            $table->string('position')->nullable();
            $table->string('department')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('employees');
    }
};
