import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

export default function EmployeeCreate({ auth, shifts }) {
    const rfidInputRef = useRef(null);
    const [preview, setPreview] = useState(null);

    const { data, setData, post, processing, errors } = useForm({
        name: '',
        code: '',
        rfid_tag: '',
        shift_id: shifts.length > 0 ? shifts[0].id : '',
        position: '',
        department: '',
        base_salary: 0, // Input Gaji Pokok (Step 13)
        photo: null,    // State untuk file foto
        is_active: true,
    });

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setData('photo', file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const submit = (e) => {
        e.preventDefault();
        // Inertia otomatis menangani FormData untuk upload file
        post(route('employees.store'));
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header="Registrasi Karyawan" // Menggunakan String agar tidak error nesting h2
        >
            <Head title="Create Employee" />

            <div className="py-12">
                <div className="max-w-2xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg p-6">
                        <form onSubmit={submit} encType="multipart/form-data">

                            {/* --- UPLOAD FOTO --- */}
                            <div className="mb-6 flex flex-col items-center">
                                <div className="w-32 h-32 mb-4 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center overflow-hidden border-4 border-white dark:border-gray-600 shadow-lg">
                                    {preview ? (
                                        <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <svg className="w-16 h-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                    )}
                                </div>
                                <label className="cursor-pointer bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold py-2 px-4 rounded shadow transition">
                                    Pilih Foto
                                    <input
                                        type="file"
                                        className="hidden"
                                        accept="image/*"
                                        onChange={handlePhotoChange}
                                    />
                                </label>
                                {errors.photo && <div className="text-red-500 text-xs italic mt-2">{errors.photo}</div>}
                            </div>

                            {/* NIK / Kode */}
                            <div className="mb-4">
                                <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">NIK / Kode Karyawan</label>
                                <input
                                    type="text"
                                    value={data.code}
                                    onChange={(e) => setData('code', e.target.value)}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 dark:bg-gray-900 dark:text-white dark:border-gray-600 leading-tight focus:outline-none focus:shadow-outline"
                                    placeholder="Contoh: EMP-001"
                                />
                                {errors.code && <div className="text-red-500 text-xs italic">{errors.code}</div>}
                            </div>

                            {/* Nama */}
                            <div className="mb-4">
                                <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Nama Lengkap</label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 dark:bg-gray-900 dark:text-white dark:border-gray-600"
                                    placeholder="Nama Lengkap Karyawan"
                                />
                                {errors.name && <div className="text-red-500 text-xs italic">{errors.name}</div>}
                            </div>

                            {/* Shift Dropdown */}
                            <div className="mb-4">
                                <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Shift Kerja</label>
                                <select
                                    value={data.shift_id}
                                    onChange={(e) => setData('shift_id', e.target.value)}
                                    className="shadow border rounded w-full py-2 px-3 text-gray-700 dark:bg-gray-900 dark:text-white dark:border-gray-600"
                                >
                                    <option value="">-- Pilih Shift --</option>
                                    {shifts.map((shift) => (
                                        <option key={shift.id} value={shift.id}>
                                            {shift.name} ({shift.start_time} - {shift.end_time})
                                        </option>
                                    ))}
                                </select>
                                {errors.shift_id && <div className="text-red-500 text-xs italic">{errors.shift_id}</div>}
                            </div>

                            {/* Gaji Pokok (Step 13) */}
                            <div className="mb-4">
                                <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Gaji Pokok (Rp)</label>
                                <input
                                    type="number"
                                    value={data.base_salary}
                                    onChange={(e) => setData('base_salary', e.target.value)}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 dark:bg-gray-900 dark:text-white dark:border-gray-600"
                                    placeholder="Contoh: 5000000"
                                />
                                {errors.base_salary && <div className="text-red-500 text-xs italic">{errors.base_salary}</div>}
                            </div>

                            {/* RFID UID Input */}
                            <div className="mb-4 bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded border border-yellow-200 dark:border-yellow-700">
                                <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">
                                    Scan Kartu RFID (Klik di sini lalu tempel kartu)
                                </label>
                                <input
                                    ref={rfidInputRef}
                                    type="text"
                                    value={data.rfid_tag}
                                    onChange={(e) => setData('rfid_tag', e.target.value)}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 dark:bg-gray-800 dark:text-white dark:border-gray-600 font-mono tracking-widest uppercase"
                                    placeholder="Tempel kartu RFID..."
                                    autoComplete="off"
                                />
                                {errors.rfid_tag && <div className="text-red-500 text-xs italic">{errors.rfid_tag}</div>}
                            </div>

                            <div className="grid grid-cols-2 gap-4 mb-4">
                                <div>
                                    <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Jabatan</label>
                                    <input
                                        type="text"
                                        value={data.position}
                                        onChange={(e) => setData('position', e.target.value)}
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 dark:bg-gray-900 dark:text-white dark:border-gray-600"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Departemen</label>
                                    <input
                                        type="text"
                                        value={data.department}
                                        onChange={(e) => setData('department', e.target.value)}
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 dark:bg-gray-900 dark:text-white dark:border-gray-600"
                                    />
                                </div>
                            </div>

                            <div className="mb-6">
                                <label className="flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={data.is_active}
                                        onChange={(e) => setData('is_active', e.target.checked)}
                                        className="form-checkbox h-5 w-5 text-green-600 rounded focus:ring-green-500"
                                    />
                                    <span className="ml-2 text-gray-700 dark:text-gray-300 font-medium select-none">Status Aktif</span>
                                </label>
                            </div>

                            <div className="flex items-center justify-end border-t dark:border-gray-700 pt-4">
                                <Link href={route('employees.index')} className="text-gray-600 dark:text-gray-400 mr-4 font-medium hover:text-gray-800 dark:hover:text-white transition">
                                    Batal
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded shadow focus:outline-none focus:shadow-outline transition disabled:opacity-50"
                                >
                                    {processing ? 'Menyimpan...' : 'Simpan Karyawan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
