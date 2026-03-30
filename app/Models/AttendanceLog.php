<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AttendanceLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'employee_id',
        'type',        // check_in / check_out
        'scanned_at',  // Waktu presisi
        'device_info',
    ];

    protected $casts = [
        'scanned_at' => 'datetime', // Otomatis jadi Carbon instance
    ];

    /**
     * Relasi: Log milik satu karyawan.
     */
    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }
}
