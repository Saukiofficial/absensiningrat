<?php

namespace App\Http\Controllers;

use App\Models\Employee;
use App\Models\Shift;
use App\Models\Holiday;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class EmployeeController extends Controller
{
    /**
     * Menampilkan daftar semua karyawan
     */
    public function index()
    {
        $employees = Employee::with('shift')->get()->map(function ($employee) {
            return [
                'id' => $employee->id,
                'code' => $employee->code,
                'name' => $employee->name,
                'rfid_tag' => $employee->rfid_tag,
                'position' => $employee->position,
                'department' => $employee->department,
                'base_salary' => $employee->base_salary,
                'leave_quota' => $employee->leave_quota, // Menampilkan sisa jatah cuti
                'is_active' => $employee->is_active,
                'can_work_on_holidays' => $employee->can_work_on_holidays,
                'shift' => $employee->shift,
                'photo_url' => $employee->photo ? asset('storage/' . $employee->photo) : null,
            ];
        });

        return Inertia::render('Employees/Index', [
            'employees' => $employees
        ]);
    }

    /**
     * Menampilkan form tambah karyawan baru
     */
    public function create()
    {
        $shifts = Shift::all();
        // Ambil data hari libur agar bisa dipilih HRD (diurutkan dari yang terdekat)
        $holidays = Holiday::orderBy('holiday_date', 'asc')->get(); 
        
        return Inertia::render('Employees/Create', [
            'shifts' => $shifts,
            'holidays' => $holidays // Kirim ke frontend untuk list checkbox
        ]);
    }

    /**
     * Menyimpan data karyawan baru ke database
     */
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'required|string|max:50|unique:employees',
            'rfid_tag' => 'nullable|string|unique:employees',
            'shift_id' => 'nullable|exists:shifts,id',
            'position' => 'nullable|string',
            'department' => 'nullable|string',
            'base_salary' => 'required|numeric|min:0', 
            'leave_quota' => 'required|integer|min:0', // Validasi jatah cuti
            'photo' => 'nullable|image|max:2048', 
            'is_active' => 'boolean',
            'can_work_on_holidays' => 'boolean',
            'assigned_holidays' => 'nullable|array', // Validasi array tanggal merah
        ]);

        $data = $request->except('photo');
        
        // Atur nilai default jika tidak dikirim (checkbox off)
        $data['is_active'] = $request->input('is_active', true);
        $data['can_work_on_holidays'] = $request->input('can_work_on_holidays', false);
        $data['leave_quota'] = $request->input('leave_quota', 0);
        
        // Simpan array tanggal merah (jika bukan teknisi, paksa menjadi array kosong)
        $data['assigned_holidays'] = $data['can_work_on_holidays'] ? $request->input('assigned_holidays', []) : [];

        // Handle upload foto profil
        if ($request->hasFile('photo')) {
            $path = $request->file('photo')->store('photos', 'public');
            $data['photo'] = $path;
        }

        Employee::create($data);

        return redirect()->route('employees.index')->with('success', 'Karyawan berhasil ditambahkan.');
    }

    /**
     * Menampilkan form edit karyawan
     */
    public function edit(Employee $employee)
    {
        $shifts = Shift::all();
        // Ambil data hari libur
        $holidays = Holiday::orderBy('holiday_date', 'asc')->get();

        return Inertia::render('Employees/Edit', [
            'employee' => $employee,
            'shifts' => $shifts,
            'holidays' => $holidays, // Kirim ke frontend
            'photo_url' => $employee->photo ? asset('storage/' . $employee->photo) : null,
        ]);
    }

    /**
     * Memperbarui data karyawan di database
     */
    public function update(Request $request, Employee $employee)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            // Pengecualian validasi unique untuk ID karyawan yang sedang diedit
            'code' => 'required|string|max:50|unique:employees,code,' . $employee->id,
            'rfid_tag' => 'nullable|string|unique:employees,rfid_tag,' . $employee->id,
            'shift_id' => 'nullable|exists:shifts,id',
            'position' => 'nullable|string',
            'department' => 'nullable|string',
            'base_salary' => 'required|numeric|min:0',
            'leave_quota' => 'required|integer|min:0', // Validasi jatah cuti
            'photo' => 'nullable|image|max:2048',
            'is_active' => 'boolean',
            'can_work_on_holidays' => 'boolean',
            'assigned_holidays' => 'nullable|array', // Validasi array tanggal merah
        ]);

        $data = $request->except('photo');
        
        $data['is_active'] = $request->input('is_active', true);
        $data['can_work_on_holidays'] = $request->input('can_work_on_holidays', false);
        $data['leave_quota'] = $request->input('leave_quota', 0);
        
        // Update array tanggal merah (jika checkbox dimatikan, bersihkan array-nya)
        $data['assigned_holidays'] = $data['can_work_on_holidays'] ? $request->input('assigned_holidays', []) : [];

        // Handle update foto profil
        if ($request->hasFile('photo')) {
            // Hapus foto lama jika ada
            if ($employee->photo) {
                Storage::disk('public')->delete($employee->photo);
            }
            $path = $request->file('photo')->store('photos', 'public');
            $data['photo'] = $path;
        }

        $employee->update($data);

        return redirect()->route('employees.index')->with('success', 'Data karyawan berhasil diperbarui.');
    }

    /**
     * Menghapus data karyawan dari database
     */
    public function destroy(Employee $employee)
    {
        // Hapus foto dari storage jika karyawan ini memiliki foto
        if ($employee->photo) {
            Storage::disk('public')->delete($employee->photo);
        }
        
        $employee->delete();
        
        return redirect()->route('employees.index')->with('success', 'Karyawan berhasil dihapus.');
    }
}