<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class GenerateAlphaAttendance extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:generate-alpha-attendance';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Command description';

    /**
     * Execute the console command.
     */
    public function handle()
{
    $service = new \App\Services\AttendanceService();
    $service->generateAlphaForToday();
    $this->info('Alpha attendance generated successfully.');
}
}
