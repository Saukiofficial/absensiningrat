<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Employee extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'shift_id',
        'code',
        'name',
        'rfid_tag',
        'position',
        'department',
        'base_salary',
        'leave_quota', // Sisa jatah cuti tahunan
        'photo',
        'is_active',
        'can_work_on_holidays', // Izin absen di tanggal merah
        'assigned_holidays', // Jadwal spesifik tanggal merah wajib masuk (array)
    ];

    /**
     * Konversi tipe data otomatis (Casting)
     */
    protected $casts = [
        'is_active' => 'boolean',
        'can_work_on_holidays' => 'boolean',
        'assigned_holidays' => 'array', // Otomatis simpan/baca JSON sebagai Array
        'base_salary' => 'decimal:2',
        'leave_quota' => 'integer',
    ];

    /**
     * Relasi: Karyawan milik 1 User (Opsional jika login terpisah)
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Relasi: Karyawan memiliki 1 Shift Kerja
     */
    public function shift(): BelongsTo
    {
        return $this->belongsTo(Shift::class);
    }

    /**
     * Relasi: Karyawan memiliki banyak riwayat absensi (Summary)
     */
    public function attendanceSummaries(): HasMany
    {
        return $this->hasMany(AttendanceSummary::class);
    }

    /**
     * Relasi: Karyawan memiliki banyak riwayat izin/cuti
     */
    public function leaves(): HasMany
    {
        return $this->hasMany(Leave::class);
    }
}