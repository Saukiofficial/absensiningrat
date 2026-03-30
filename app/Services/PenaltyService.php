<?php

namespace App\Services;

class PenaltyService
{
    /**
     * Konfigurasi Default (Bisa diambil dari Database/Settings nantinya)
     */
    protected $hourlyRate = 12019; // Rp 12.019 per jam
    protected $maxDailyPenalty = 50000; // Maks Rp 50.000 per hari
    protected $alphaPenalty = 50000; // Denda Alpha (Flat)

    /**
     * Constructor: Di sini nanti Anda bisa inject Settings dari Database
     * agar admin bisa ubah tarif tanpa otak-atik kodingan.
     */
    public function __construct()
    {
        // Contoh implementasi masa depan:
        // $this->hourlyRate = Setting::get('penalty_hourly_rate', 12019);
        // $this->maxDailyPenalty = Setting::get('penalty_max_daily', 50000);
    }

    /**
     * Hitung Penalti Keterlambatan (Late)
     * Aturan:
     * 1. Dibulatkan ke atas per jam (ceil).
     * 2. Kalikan dengan tarif per jam.
     * 3. Tidak boleh melebihi batas maksimal harian.
     *
     * @param int $minutesLate Total menit keterlambatan (sudah dikurangi toleransi di step sebelumnya)
     * @return float Nominal Denda (Rupiah)
     */
    public function calculateLatePenalty(int $minutesLate): float
    {
        // Jika tidak telat (0 atau negatif), denda 0
        if ($minutesLate <= 0) {
            return 0;
        }

        // 1. Konversi menit ke jam (Pembulatan ke ATAS)
        // Contoh: 16 menit / 60 = 0.26 -> ceil jadi 1 jam
        // Contoh: 65 menit / 60 = 1.08 -> ceil jadi 2 jam
        $hours = ceil($minutesLate / 60);

        // 2. Hitung Nominal Dasar
        $penalty = $hours * $this->hourlyRate;

        // 3. Terapkan Batas Maksimal (Capping)
        // Jika hasil perhitungan > 50.000, maka ambil 50.000
        return min($penalty, $this->maxDailyPenalty);
    }

    /**
     * Hitung Penalti Alpha (Mangkir)
     * Aturan: Flat rate per hari
     */
    public function calculateAlphaPenalty(): float
    {
        return $this->alphaPenalty;
    }

    /**
     * Helper untuk format Rupiah (Opsional)
     */
    public function formatRupiah($amount)
    {
        return 'Rp ' . number_format($amount, 0, ',', '.');
    }
}
