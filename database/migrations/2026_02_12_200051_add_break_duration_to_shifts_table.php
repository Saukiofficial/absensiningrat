<?php

    use Illuminate\Database\Migrations\Migration;
    use Illuminate\Database\Schema\Blueprint;
    use Illuminate\Support\Facades\Schema;

    return new class extends Migration
    {
        public function up()
        {
            Schema::table('shifts', function (Blueprint $table) {
                // Menambahkan kolom break_duration (integer, default 0) setelah end_time
                $table->integer('break_duration')->default(0)->after('end_time');
            });
        }

        public function down()
        {
            Schema::table('shifts', function (Blueprint $table) {
                $table->dropColumn('break_duration');
            });
        }
    };