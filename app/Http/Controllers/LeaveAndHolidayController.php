<?php

namespace App\Http\Controllers;

use App\Models\Holiday;
use App\Models\Leave;
use App\Models\Employee;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LeaveAndHolidayController extends Controller
{
    // --- HOLIDAYS ---
    public function holidays()
    {
        $holidays = Holiday::orderBy('holiday_date', 'desc')->get();
        return Inertia::render('Holidays/Index', ['holidays' => $holidays]);
    }

    public function storeHoliday(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'holiday_date' => 'required|date|unique:holidays,holiday_date',
            'description' => 'nullable|string'
        ]);

        Holiday::create($request->all());
        return redirect()->back()->with('success', 'Hari Libur berhasil ditambahkan.');
    }

    public function destroyHoliday(Holiday $holiday)
    {
        $holiday->delete();
        return redirect()->back()->with('success', 'Hari libur dihapus.');
    }

    // --- LEAVES (IZIN/SAKIT/CUTI) ---
    public function leaves()
    {
        $leaves = Leave::with('employee')->orderBy('start_date', 'desc')->get();
        $employees = Employee::where('is_active', true)->get();
        return Inertia::render('Leaves/Index', [
            'leaves' => $leaves,
            'employees' => $employees
        ]);
    }

    public function storeLeave(Request $request)
    {
        $request->validate([
            'employee_id' => 'required|exists:employees,id',
            'type' => 'required|in:IZIN,SAKIT,CUTI',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'reason' => 'nullable|string'
        ]);

        // Default status adalah APPROVED karena diinput oleh Admin
        Leave::create(array_merge($request->all(), ['status' => 'APPROVED']));
        return redirect()->back()->with('success', 'Data Izin/Cuti berhasil disimpan.');
    }

    public function destroyLeave(Leave $leave)
    {
        $leave->delete();
        return redirect()->back()->with('success', 'Data Izin/Cuti dihapus.');
    }
}