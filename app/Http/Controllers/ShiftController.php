<?php

namespace App\Http\Controllers;

use App\Models\Shift;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ShiftController extends Controller
{
    /**
     * Menampilkan daftar shift.
     */
    public function index()
    {
        $shifts = Shift::all();
        return Inertia::render('Shifts/Index', [
            'shifts' => $shifts
        ]);
    }

    /**
     * Form Tambah Shift.
     */
    public function create()
    {
        return Inertia::render('Shifts/Create');
    }

    /**
     * Simpan Shift Baru.
     */
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i', // Isi dengan 22:00
            'break_duration' => 'required|integer|min:0', // Isi dengan 120 (menit)
        ]);

        Shift::create($request->all());

        return redirect()->route('shifts.index')->with('success', 'Shift berhasil dibuat.');
    }

    /**
     * Form Edit Shift.
     */
    public function edit(Shift $shift)
    {
        return Inertia::render('Shifts/Edit', [
            'shift' => $shift
        ]);
    }

    /**
     * Update Shift.
     */
    public function update(Request $request, Shift $shift)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i',
            'break_duration' => 'required|integer|min:0',
        ]);

        $shift->update($request->all());

        return redirect()->route('shifts.index')->with('success', 'Shift berhasil diperbarui.');
    }

    /**
     * Hapus Shift.
     */
    public function destroy(Shift $shift)
    {
        // Cek apakah ada karyawan yang masih menggunakan shift ini
        if ($shift->employees()->exists()) {
            return back()->withErrors(['error' => 'Shift tidak bisa dihapus karena masih digunakan oleh karyawan.']);
        }

        $shift->delete();
        return back()->with('success', 'Shift berhasil dihapus.');
    }
}
