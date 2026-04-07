<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        // Tabel Hari Libur
        Schema::create('holidays', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // Contoh: Idul Fitri, Tahun Baru
            $table->date('holiday_date')->unique();
            $table->text('description')->nullable();
            $table->timestamps();
        });

        // Tabel Izin/Cuti
        Schema::create('leaves', function (Blueprint $table) {
            $table->id();
            $table->foreignId('employee_id')->constrained()->cascadeOnDelete();
            $table->enum('type', ['IZIN', 'SAKIT', 'CUTI']);
            $table->date('start_date');
            $table->date('end_date');
            $table->text('reason')->nullable();
            $table->enum('status', ['PENDING', 'APPROVED', 'REJECTED'])->default('APPROVED'); // Default approved jika diinput Admin
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('leaves');
        Schema::dropIfExists('holidays');
    }
};