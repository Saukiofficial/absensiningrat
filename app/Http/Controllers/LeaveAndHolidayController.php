<?php

namespace App\Http\Controllers;

use App\Models\Holiday;
use App\Models\Leave;
use App\Models\Employee;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon; // Wajib import Carbon untuk perhitungan hari

class LeaveAndHolidayController extends Controller
{
    // ==========================================
    // MANAJEMEN HARI LIBUR NASIONAL
    // ==========================================
    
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


    // ==========================================
    // MANAJEMEN IZIN, SAKIT, DAN CUTI TAHUNAN
    // ==========================================
    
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

        $employee = Employee::find($request->employee_id);
        
        // Hitung total hari cuti yang diajukan (Tgl Selesai - Tgl Mulai + 1 Hari)
        // Contoh: Cuti 10 April s.d 11 April = 2 Hari
        $start = Carbon::parse($request->start_date);
        $end = Carbon::parse($request->end_date);
        $days = $start->diffInDays($end) + 1;

        // Jika tipenya CUTI TAHUNAN, validasi dan potong kuota sisa cuti karyawan
        if ($request->type === 'CUTI') {
            if ($employee->leave_quota < $days) {
                // Lempar pesan error khusus jika jatah cuti kurang
                return redirect()->back()->withErrors([
                    'custom_error' => "Jatah cuti tidak mencukupi! Sisa cuti {$employee->name}: {$employee->leave_quota} hari, sedangkan pengajuan: {$days} hari."
                ]);
            }
            // Kurangi jatah di database secara otomatis
            $employee->decrement('leave_quota', $days);
        }

        // Simpan data izin/cuti ke database, status default langsung APPROVED karena HRD yang input
        Leave::create(array_merge($request->all(), ['status' => 'APPROVED']));
        
        return redirect()->back()->with('success', 'Data Izin/Cuti berhasil disimpan.');
    }

    public function destroyLeave(Leave $leave)
    {
        // PENTING: Kembalikan jatah cuti karyawan jika yang dihapus/dibatalkan adalah CUTI TAHUNAN
        if ($leave->type === 'CUTI') {
            $start = Carbon::parse($leave->start_date);
            $end = Carbon::parse($leave->end_date);
            $days = $start->diffInDays($end) + 1;
            
            // Tambahkan kembali jatah cutinya
            $leave->employee->increment('leave_quota', $days);
        }

        $leave->delete();
        return redirect()->back()->with('success', 'Data Izin/Cuti dihapus. Jatah cuti telah dikembalikan.');
    }
}