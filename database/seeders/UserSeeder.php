<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Akun Administrator (Super Admin)
        User::create([
            'name' => 'Administrator',
            'email' => 'admin@ningrat.net',
            'password' => Hash::make('password123'), // Ganti dengan password aman
            // 'role' => 'admin', // Aktifkan jika nanti sudah ada kolom role
        ]);

        // 2. Akun HRD
        User::create([
            'name' => 'Staff HRD',
            'email' => 'hrd@ningrat.net',
            'password' => Hash::make('hrd12345'),
        ]);

        // 3. Akun Karyawan Contoh (Jika karyawan bisa login web)
        User::create([
            'name' => 'Budi Santoso',
            'email' => 'budi@ningrat.net',
            'password' => Hash::make('karyawan1'),
        ]);
    }
}
