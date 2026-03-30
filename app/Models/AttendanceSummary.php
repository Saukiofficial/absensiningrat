<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AttendanceSummary extends Model
{
    use HasFactory;

    protected $fillable = [
        'employee_id',
        'shift_id',
        'date',
        'check_in_time',
        'check_out_time',
        'late_minutes',
        'early_leave_minutes',
        'work_duration_minutes',
        'is_late',
        'is_present',
        'status', // <--- TAMBAHKAN INI
    ];

    protected $casts = [
        'date' => 'date',
        'is_late' => 'boolean',
        'is_present' => 'boolean',
    ];

    // ... relations (employee, shift) tetap sama ...
    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function shift(): BelongsTo
    {
        return $this->belongsTo(Shift::class);
    }
}
