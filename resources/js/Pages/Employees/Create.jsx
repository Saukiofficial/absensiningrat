import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { useState } from 'react';

export default function EmployeeCreate({ auth, shifts, holidays }) {
    const [preview, setPreview] = useState(null);

    const { data, setData, post, processing, errors } = useForm({
        name: '',
        code: '',
        rfid_tag: '',
        shift_id: '',
        position: '',
        department: '',
        base_salary: 0, 
        leave_quota: 0, // <--- TAMBAHAN UNTUK JATAH CUTI AWAL
        photo: null, 
        is_active: true,
        can_work_on_holidays: false, 
        assigned_holidays: [], // <--- ARRAY UNTUK TANGGAL MERAH YANG DIPILIH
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
        post(route('employees.store'));
    };

    return (
        <AuthenticatedLayout user={auth.user} header="Tambah Karyawan Baru">
            <Head title="Tambah Employee" />

            <div className="py-12">
                <div className="max-w-2xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg p-6">
                        <form onSubmit={submit} encType="multipart/form-data">
                            
                            {/* --- AREA FOTO PROFIL --- */}
                            <div className="mb-6 flex flex-col items-center">
                                <div className="w-32 h-32 mb-4 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center overflow-hidden border-4 border-white dark:border-gray-600 shadow-lg relative group">
                                    {preview ? (
                                        <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="text-gray-400">
                                            <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                        <span className="text-white text-xs font-bold">Pilih Foto</span>
                                    </div>
                                    <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept="image/*" onChange={handlePhotoChange}/>
                                </div>
                                {errors.photo && <div className="text-red-500 text-xs italic mt-2">{errors.photo}</div>}
                            </div>

                            <div className="mb-4">
                                <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">NIK / Kode Karyawan</label>
                                <input type="text" value={data.code} onChange={(e) => setData('code', e.target.value)} className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 dark:bg-gray-900 dark:text-white dark:border-gray-600" />
                                {errors.code && <div className="text-red-500 text-xs italic">{errors.code}</div>}
                            </div>

                            <div className="mb-4">
                                <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Nama Lengkap</label>
                                <input type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 dark:bg-gray-900 dark:text-white dark:border-gray-600" />
                                {errors.name && <div className="text-red-500 text-xs italic">{errors.name}</div>}
                            </div>

                            <div className="mb-4">
                                <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Shift Kerja</label>
                                <select value={data.shift_id} onChange={(e) => setData('shift_id', e.target.value)} className="shadow border rounded w-full py-2 px-3 text-gray-700 dark:bg-gray-900 dark:text-white dark:border-gray-600">
                                    <option value="">-- Pilih Shift --</option>
                                    {shifts.map((shift) => (
                                        <option key={shift.id} value={shift.id}>{shift.name} ({shift.start_time} - {shift.end_time})</option>
                                    ))}
                                </select>
                                {errors.shift_id && <div className="text-red-500 text-xs italic">{errors.shift_id}</div>}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                {/* --- INPUT GAJI POKOK --- */}
                                <div>
                                    <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Gaji Pokok (Rp)</label>
                                    <input type="number" step="1" min="0" value={data.base_salary} onChange={(e) => setData('base_salary', e.target.value)} className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 dark:bg-gray-900 dark:text-white dark:border-gray-600 font-mono" placeholder="0" />
                                    {errors.base_salary && <div className="text-red-500 text-xs italic">{errors.base_salary}</div>}
                                </div>
                                {/* --- INPUT JATAH CUTI --- */}
                                <div>
                                    <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Jatah Cuti Tahunan (Hari)</label>
                                    <input type="number" step="1" min="0" value={data.leave_quota} onChange={(e) => setData('leave_quota', e.target.value)} className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 dark:bg-gray-900 dark:text-white dark:border-gray-600 font-mono" placeholder="Misal: 5" />
                                    <p className="text-xs text-gray-500 mt-1">Isi 0 jika tidak memiliki jatah cuti.</p>
                                    {errors.leave_quota && <div className="text-red-500 text-xs italic">{errors.leave_quota}</div>}
                                </div>
                            </div>

                            <div className="mb-4">
                                <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">RFID Tag (UID Kartu)</label>
                                <input type="text" value={data.rfid_tag} onChange={(e) => setData('rfid_tag', e.target.value)} className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 dark:bg-gray-900 dark:text-white dark:border-gray-600 font-mono tracking-widest uppercase" placeholder="Scan kartu..." />
                                {errors.rfid_tag && <div className="text-red-500 text-xs italic">{errors.rfid_tag}</div>}
                            </div>

                            <div className="grid grid-cols-2 gap-4 mb-4">
                                <div>
                                    <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Jabatan</label>
                                    <input type="text" value={data.position} onChange={(e) => setData('position', e.target.value)} className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 dark:bg-gray-900 dark:text-white dark:border-gray-600" />
                                </div>
                                <div>
                                    <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Departemen</label>
                                    <input type="text" value={data.department} onChange={(e) => setData('department', e.target.value)} className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 dark:bg-gray-900 dark:text-white dark:border-gray-600" />
                                </div>
                            </div>

                            <div className="mb-6">
                                <label className="flex items-center cursor-pointer">
                                    <input type="checkbox" checked={data.is_active} onChange={(e) => setData('is_active', e.target.checked)} className="form-checkbox h-5 w-5 text-green-600 rounded focus:ring-green-500" />
                                    <span className="ml-2 text-gray-700 dark:text-gray-300 font-medium select-none">Status Aktif</span>
                                </label>
                            </div>

                            {/* --- CHECKBOX HARI LIBUR & MULTISELECT TANGGAL --- */}
                            <div className="mb-6 bg-blue-50 dark:bg-blue-900/20 p-4 rounded border border-blue-200 dark:border-blue-800 transition-all">
                                <label className="flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={data.can_work_on_holidays}
                                        onChange={(e) => {
                                            setData('can_work_on_holidays', e.target.checked);
                                            if (!e.target.checked) setData('assigned_holidays', []); // Reset jika dimatikan
                                        }}
                                        className="form-checkbox h-5 w-5 text-blue-600 rounded focus:ring-blue-500"
                                    />
                                    <span className="ml-2 text-blue-800 dark:text-blue-300 font-bold select-none">
                                        Teknisi / Jadwal Piket Libur
                                    </span>
                                </label>
                                <p className="text-xs text-blue-600 dark:text-blue-400 mt-2 ml-7">
                                    Centang untuk memberikan pengecualian absen di tanggal merah, lalu pilih jadwal wajib masuknya di bawah ini.
                                </p>

                                {/* Muncul Hanya Jika Checkbox Atas Dicentang */}
                                {data.can_work_on_holidays && (
                                    <div className="mt-4 ml-7 bg-white dark:bg-gray-800 p-3 rounded border border-blue-100 dark:border-blue-900">
                                        <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Pilih Tanggal Merah Wajib Masuk (Tugas Piket):</p>
                                        
                                        {holidays && holidays.length > 0 ? (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-2">
                                                {holidays.map(holiday => {
                                                    // Ambil hanya YYYY-MM-DD
                                                    const cleanDate = holiday.holiday_date.split('T')[0];
                                                    // Buat format cantik (Contoh: 17 April 2026)
                                                    const displayDate = new Date(cleanDate).toLocaleDateString('id-ID', {
                                                        day: 'numeric', month: 'long', year: 'numeric'
                                                    });

                                                    return (
                                                        <label key={holiday.id} className="flex items-start space-x-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded border border-gray-100 dark:border-gray-700">
                                                            <input
                                                                type="checkbox"
                                                                checked={data.assigned_holidays.includes(cleanDate)}
                                                                onChange={(e) => {
                                                                    if (e.target.checked) {
                                                                        setData('assigned_holidays', [...data.assigned_holidays, cleanDate]);
                                                                    } else {
                                                                        setData('assigned_holidays', data.assigned_holidays.filter(d => d !== cleanDate));
                                                                    }
                                                                }}
                                                                className="form-checkbox h-4 w-4 text-indigo-600 mt-0.5 rounded focus:ring-indigo-500"
                                                            />
                                                            <span className="text-sm text-gray-700 dark:text-gray-300 leading-tight">
                                                                <span className="font-bold block text-blue-600 dark:text-blue-400">{holiday.name}</span>
                                                                <span className="text-xs text-gray-500 font-mono">{displayDate}</span>
                                                            </span>
                                                        </label>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <p className="text-xs text-red-500 italic">Belum ada data Hari Libur Nasional di sistem.</p>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center justify-end border-t dark:border-gray-700 pt-4">
                                <Link href={route('employees.index')} className="text-gray-600 dark:text-gray-400 mr-4 font-medium hover:text-gray-800 dark:hover:text-white transition">Batal</Link>
                                <button type="submit" disabled={processing} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded shadow focus:outline-none focus:shadow-outline transition disabled:opacity-50">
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