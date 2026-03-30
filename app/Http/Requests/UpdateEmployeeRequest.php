<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateEmployeeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            // Ignore current ID saat update agar tidak error "Code/RFID already taken"
            'code' => ['required', 'string', Rule::unique('employees', 'code')->ignore($this->employee)],
            'rfid_tag' => ['required', 'string', Rule::unique('employees', 'rfid_tag')->ignore($this->employee)],
            'shift_id' => ['required', 'exists:shifts,id'],
            'position' => ['nullable', 'string', 'max:100'],
            'department' => ['nullable', 'string', 'max:100'],
            'is_active' => ['boolean'],
        ];
    }
}
