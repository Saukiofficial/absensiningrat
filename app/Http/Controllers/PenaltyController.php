<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;

class PenaltyController extends Controller
{
    /**
     * Menampilkan halaman konfigurasi denda.
     */
    public function index()
    {
        // Di aplikasi real, nilai ini diambil dari database (Model Setting)
        // Contoh: Setting::where('key', 'late_fee_per_hour')->first()->value;
        $config = [
            'late_fee_per_hour' => 12019,
            'max_late_fee_per_day' => 50000,
            'alpha_fine' => 50000,
        ];

        return Inertia::render('Penalties/Index', [
            'penaltyConfig' => $config
        ]);
    }

    /**
     * Menyimpan perubahan konfigurasi denda.
     */
    public function update(Request $request)
    {
        $request->validate([
            'late_fee_per_hour' => 'required|numeric|min:0',
            'max_late_fee_per_day' => 'required|numeric|min:0',
            'alpha_fine' => 'required|numeric|min:0',
        ]);

        // LOGIC SIMPAN KE DB (TODO: Implementasi Tabel Settings)
        // Setting::updateOrCreate(['key' => 'late_fee_per_hour'], ['value' => $request->late_fee_per_hour]);
        // ... dst

        return redirect()->back()->with('success', 'Konfigurasi denda berhasil diperbarui.');
    }
}
