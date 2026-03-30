<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class RoleController extends Controller
{
    public function index()
    {


        $totalUsers = User::count();
        $adminCount = 1;
        $employeeCount = max(0, $totalUsers - 1);

        $roles = [
            [
                'id' => 1,
                'name' => 'Administrator',
                'users_count' => $adminCount,
                'permissions' => ['all'],
                'is_system' => true,
            ],
            [
                'id' => 2,
                'name' => 'Karyawan',
                'users_count' => $employeeCount,
                'permissions' => ['view_own_attendance', 'clock_in_out'],
                'is_system' => true,
            ],
        ];

        return Inertia::render('Roles/Index', [
            'roles' => $roles
        ]);
    }

    public function create()
    {
        // Form tambah role
    }

    public function store(Request $request)
    {
        // Logic simpan role baru
    }
}
