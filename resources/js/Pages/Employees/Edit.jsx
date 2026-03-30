import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { useState } from 'react';

export default function EmployeeEdit({ auth, employee, shifts, photo_url }) {
    const [preview, setPreview] = useState(photo_url);

    // Inisialisasi form dengan data karyawan yang ada
    const { data, setData, post, processing, errors } = useForm({
        _method: 'PUT', // Penting: Inertia kirim file via POST, Laravel butuh PUT untuk update
        name: employee.name || '',
        code: employee.code || '',
        rfid_tag: employee.rfid_tag || '',
        shift_id: employee.shift_id || '',
        position: employee.position || '',
        department: employee.department || '',
        // Pastikan base_salary bulat untuk input type="number"
        base_salary: employee.base_salary ? Math.round(employee.base_salary) : 0,
        photo: null, // Field untuk file foto baru
        is_active: Boolean(employee.is_active),
    });

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setData('photo', file);
            // Buat URL sementara untuk preview gambar yang baru dipilih
            setPreview(URL.createObjectURL(file));
        }
    };

    const submit = (e) => {
        e.preventDefault();
        // Gunakan method POST (karena ada file upload) tapi diarahkan ke route update dengan _method: PUT
        post(route('employees.update', employee.id));
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header="Edit Karyawan" // Gunakan string biasa agar tidak error nesting h2
        >
            <Head title="Edit Employee" />

            <div className="py-12">
                <div className="max-w-2xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg p-6">
                        <form onSubmit={submit} encType="multipart/form-data">

                            {/* --- AREA FOTO PROFIL --- */}
                            <div className="mb-6 flex flex-col items-center">
                                <div className="w-32 h-32 mb-4 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center overflow-hidden border-4 border-white dark:border-gray-600 shadow-lg relative group">
                                    {preview ? (
                                        <img
                                            src={preview}
                                            alt="Preview"
                                            className="w-full h-full object-cover"
                                            onError={(e) => {e.target.onerror = null; e.target.src="https://ui-avatars.com/api/?name=" + data.name}}
                                        />
                                    ) : (
                                        <div className="text-gray-400 text-4xl font-bold uppercase">
                                            {data.name.charAt(0)}
                                        </div>
                                    )}

                                    {/* Overlay Icon Ganti Foto */}
                                    <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                        <span className="text-white text-xs font-bold">Ganti</span>
                                    </div>

                                    {/* Input File Tersembunyi di atas area foto */}
                                    <input
                                        type="file"
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        accept="image/*"
                                        onChange={handlePhotoChange}
                                    />
                                </div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Klik foto untuk mengubah</p>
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
                                />
                                {errors.code && <div className="text-red-500 text-xs italic">{errors.code}</div>}
                            </div>

                            {/* Nama Lengkap */}
                            <div className="mb-4">
                                <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Nama Lengkap</label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 dark:bg-gray-900 dark:text-white dark:border-gray-600"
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

                            {/* Gaji Pokok (Update) */}
                            <div className="mb-4">
                                <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Gaji Pokok (Rp)</label>
                                <input
                                    type="number"

                                    step="1"
                                    min="0"
                                    value={data.base_salary}
                                    onChange={(e) => setData('base_salary', e.target.value)}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 dark:bg-gray-900 dark:text-white dark:border-gray-600 font-mono"
                                    placeholder="0"
                                />
                                {errors.base_salary && <div className="text-red-500 text-xs italic">{errors.base_salary}</div>}
                            </div>

                            {/* RFID Tag */}
                            <div className="mb-4">
                                <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">RFID Tag (UID Kartu)</label>
                                <input
                                    type="text"
                                    value={data.rfid_tag}
                                    onChange={(e) => setData('rfid_tag', e.target.value)}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 dark:bg-gray-900 dark:text-white dark:border-gray-600 font-mono tracking-widest uppercase"
                                    placeholder="Scan kartu jika ingin mengganti..."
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
                                    {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
