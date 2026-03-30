<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreEmployeeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Ubah ke true agar admin bisa akses
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'code' => ['required', 'string', 'unique:employees,code'], // NIK
            'rfid_tag' => ['required', 'string', 'unique:employees,rfid_tag'], // RFID UID
            'shift_id' => ['required', 'exists:shifts,id'],
            'position' => ['nullable', 'string', 'max:100'],
            'department' => ['nullable', 'string', 'max:100'],
            'is_active' => ['boolean'],
        ];
    }
}
