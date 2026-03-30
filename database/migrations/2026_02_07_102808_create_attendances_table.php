<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('attendances', function (Blueprint $table) {
            $table->id();
            // Menghubungkan ke tabel users
            $table->foreignId('user_id')->constrained()->onDelete('cascade');

            $table->dateTime('clock_in')->nullable();
            $table->dateTime('clock_out')->nullable();

            // Status: present (hadir), late (terlambat), permit (izin), dll.
            $table->string('status')->default('present');

            // Catatan tambahan (misal: "Telat karena ban bocor" atau "Auto break")
            $table->text('note')->nullable();

            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('attendances');
    }
};
