<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('attendance_summaries', function (Blueprint $table) {
            // Menambah kolom status setelah kolom is_present
            // Enum: HADIR, TERLAMBAT, KURANG_JAM, IZIN, SAKIT, CUTI, ALPHA
            $table->string('status')->default('ALPHA')->after('is_present');
        });
    }

    public function down()
    {
        Schema::table('attendance_summaries', function (Blueprint $table) {
            $table->dropColumn('status');
        });
    }
};
