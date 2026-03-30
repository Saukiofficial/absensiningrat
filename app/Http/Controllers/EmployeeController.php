<?php

namespace App\Http\Controllers;

use App\Models\Employee;
use App\Models\Shift;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class EmployeeController extends Controller
{
    /**
     * Menampilkan daftar karyawan.
     */
    public function index()
    {
        // Ambil data karyawan beserta relasi shift, urutkan terbaru
        // Map untuk menambahkan photo_url agar bisa diakses di frontend
        $employees = Employee::with('shift')->latest()->get()->map(function ($employee) {
            return [
                ...$employee->toArray(),
                'photo_url' => $employee->photo ? asset('storage/' . $employee->photo) : null,
            ];
        });

        return Inertia::render('Employees/Index', [
            'employees' => $employees
        ]);
    }

    /**
     * Menampilkan Form Tambah Karyawan.
     */
    public function create()
    {
        // Ambil semua shift untuk dropdown pilihan di form
        $shifts = Shift::all();

        return Inertia::render('Employees/Create', [
            'shifts' => $shifts
        ]);
    }

    /**
     * Menyimpan data karyawan baru.
     */
    public function store(Request $request)
    {
        // Validasi Input
        $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'required|string|unique:employees,code',
            'rfid_tag' => 'nullable|string|unique:employees,rfid_tag',
            'shift_id' => 'required|exists:shifts,id',
            'position' => 'nullable|string',
            'department' => 'nullable|string',
            'base_salary' => 'required|numeric|min:0', // Validasi Gaji Pokok (Penting untuk Payroll)
            'photo' => 'nullable|image|max:2048', // Validasi Foto (Max 2MB)
            'is_active' => 'boolean',
        ]);

        // Ambil semua data request kecuali foto (karena akan diproses khusus)
        $data = $request->except('photo');

        // Handle Upload Foto
        if ($request->hasFile('photo')) {
            // Simpan di folder storage/app/public/employees
            $path = $request->file('photo')->store('employees', 'public');
            $data['photo'] = $path;
        }

        // Set default is_active jika tidak dikirim dari frontend
        $data['is_active'] = $request->input('is_active', true);

        // Simpan ke Database
        Employee::create($data);

        return redirect()->route('employees.index')->with('success', 'Karyawan berhasil ditambahkan.');
    }

    /**
     * Menampilkan Form Edit Karyawan.
     */
    public function edit(Employee $employee)
    {
        $shifts = Shift::all();

        return Inertia::render('Employees/Edit', [
            'employee' => $employee,
            'shifts' => $shifts,
            // Kirim URL foto lama untuk preview di form edit
            'photo_url' => $employee->photo ? asset('storage/' . $employee->photo) : null,
        ]);
    }

    /**
     * Update data karyawan.
     */
    public function update(Request $request, Employee $employee)
    {
        // Validasi (Perhatikan unique rule mengecualikan ID karyawan ini sendiri)
        $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'required|string|unique:employees,code,' . $employee->id,
            'rfid_tag' => 'nullable|string|unique:employees,rfid_tag,' . $employee->id,
            'shift_id' => 'required|exists:shifts,id',
            'position' => 'nullable|string',
            'department' => 'nullable|string',
            'base_salary' => 'required|numeric|min:0', // Update Gaji Pokok
            'photo' => 'nullable|image|max:2048',
            'is_active' => 'boolean',
        ]);

        $data = $request->except('photo');

        // Handle Update Foto
        if ($request->hasFile('photo')) {
            // Hapus foto lama dari storage jika ada
            if ($employee->photo) {
                Storage::disk('public')->delete($employee->photo);
            }
            // Upload foto baru
            $path = $request->file('photo')->store('employees', 'public');
            $data['photo'] = $path;
        }

        // Update data di Database
        $employee->update($data);

        return redirect()->route('employees.index')->with('success', 'Data karyawan diperbarui.');
    }

    /**
     * Hapus karyawan.
     */
    public function destroy(Employee $employee)
    {
        // Hapus file foto dari storage sebelum hapus record database agar tidak jadi sampah
        if ($employee->photo) {
            Storage::disk('public')->delete($employee->photo);
        }

        $employee->delete();

        return redirect()->back()->with('success', 'Karyawan dihapus.');
    }
}
