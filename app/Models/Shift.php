<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Shift extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'start_time',
        'end_time',
        'break_duration',
    ];

    /**
     * Relasi: Satu Shift bisa dimiliki banyak karyawan.
     */
    public function employees(): HasMany
    {
        return $this->hasMany(Employee::class);
    }
}