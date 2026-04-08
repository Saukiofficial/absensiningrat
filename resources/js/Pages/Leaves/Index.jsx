import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';

export default function Leaves({ auth, leaves, employees }) {
    const { data, setData, post, processing, reset, errors } = useForm({
        employee_id: '', type: 'IZIN', start_date: '', end_date: '', reason: ''
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('leaves.store'), { onSuccess: () => reset() });
    };

    const selectedEmployee = employees.find(emp => emp.id == data.employee_id);

    const formatTanggal = (isoString) => {
        if (!isoString) return '-';
        const cleanDate = isoString.split('T')[0];
        return new Date(cleanDate).toLocaleDateString('id-ID', {
            day: 'numeric', month: 'long', year: 'numeric'
        });
    };

    const typeBadge = (type) => {
        const map = {
            IZIN:  'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
            SAKIT: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300',
            CUTI:  'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
        };
        return map[type] || 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300';
    };

    return (
        <AuthenticatedLayout header="Data Izin & Cuti Karyawan">
            <Head title="Izin & Cuti" />

            <div className="py-6 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">

                {/* --- FORM INPUT --- */}
                <div className="bg-white dark:bg-gray-800 p-6 shadow-sm rounded-xl border border-gray-200 dark:border-gray-700 md:col-span-1 h-fit transition-colors duration-300">
                    <div className="flex items-center gap-2 mb-6">
                        <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center">
                            <svg className="w-4 h-4 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                            </svg>
                        </div>
                        <h3 className="font-semibold text-gray-900 dark:text-white text-base">Input Izin Karyawan</h3>
                    </div>

                    <form onSubmit={submit} className="space-y-4">

                        {/* Dropdown Karyawan */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                                Karyawan
                            </label>
                            <select
                                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 px-3 py-2 text-sm focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:focus:ring-indigo-400/20 outline-none transition-all duration-200"
                                value={data.employee_id}
                                onChange={e => setData('employee_id', e.target.value)}
                            >
                                <option value="">- Pilih Karyawan -</option>
                                {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
                            </select>
                            {errors.employee_id && (
                                <p className="text-red-500 dark:text-red-400 text-xs mt-1.5 flex items-center gap-1">
                                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                                    {errors.employee_id}
                                </p>
                            )}

                            {/* Indikator Jatah Cuti */}
                            {selectedEmployee && (
                                <div className={`mt-2 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 ${
                                    selectedEmployee.leave_quota > 0
                                        ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                                        : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                                }`}>
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    Sisa Jatah Cuti: {selectedEmployee.leave_quota} Hari
                                </div>
                            )}
                        </div>

                        {/* Dropdown Tipe Izin */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                                Tipe Izin
                            </label>
                            <select
                                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 px-3 py-2 text-sm font-semibold focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:focus:ring-indigo-400/20 outline-none transition-all duration-200"
                                value={data.type}
                                onChange={e => setData('type', e.target.value)}
                            >
                                <option value="IZIN">Izin Keperluan</option>
                                <option value="SAKIT">Sakit</option>
                                <option value="CUTI">Cuti Tahunan</option>
                            </select>
                        </div>

                        {/* Input Tanggal Mulai & Sampai */}
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                                    Mulai
                                </label>
                                <input
                                    type="date"
                                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 px-3 py-2 text-sm focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:focus:ring-indigo-400/20 outline-none transition-all duration-200"
                                    value={data.start_date}
                                    onChange={e => setData('start_date', e.target.value)}
                                />
                                {errors.start_date && (
                                    <p className="text-red-500 dark:text-red-400 text-xs mt-1">{errors.start_date}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                                    Sampai
                                </label>
                                <input
                                    type="date"
                                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 px-3 py-2 text-sm focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:focus:ring-indigo-400/20 outline-none transition-all duration-200"
                                    value={data.end_date}
                                    onChange={e => setData('end_date', e.target.value)}
                                />
                                {errors.end_date && (
                                    <p className="text-red-500 dark:text-red-400 text-xs mt-1">{errors.end_date}</p>
                                )}
                            </div>
                        </div>

                        {/* Error Kustom Jatah Cuti */}
                        {errors.custom_error && (
                            <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 dark:border-red-400 text-red-700 dark:text-red-300 p-3 text-sm rounded-lg">
                                <p className="font-bold">Gagal Menyimpan</p>
                                <p className="mt-0.5">{errors.custom_error}</p>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-sm font-semibold rounded-lg py-2.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm hover:shadow-md"
                        >
                            {processing ? (
                                <>
                                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                                    </svg>
                                    Menyimpan...
                                </>
                            ) : (
                                <>
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                    </svg>
                                    Simpan Izin
                                </>
                            )}
                        </button>
                    </form>
                </div>

                {/* --- TABEL DATA RIWAYAT --- */}
                <div className="bg-white dark:bg-gray-800 shadow-sm rounded-xl border border-gray-200 dark:border-gray-700 md:col-span-2 overflow-hidden transition-colors duration-300">
                    <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center">
                                <svg className="w-4 h-4 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <h3 className="font-semibold text-gray-900 dark:text-white text-base">Riwayat Izin & Cuti</h3>
                        </div>
                        {leaves && leaves.length > 0 && (
                            <span className="text-xs font-medium bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 px-2.5 py-1 rounded-full">
                                {leaves.length} data
                            </span>
                        )}
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Karyawan</th>
                                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Tipe</th>
                                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Tanggal</th>
                                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {leaves && leaves.length > 0 ? (
                                    leaves.map(l => (
                                        <tr key={l.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-150">
                                            <td className="px-6 py-3.5">
                                                <span className="font-medium text-gray-900 dark:text-gray-100">{l.employee?.name}</span>
                                            </td>
                                            <td className="px-6 py-3.5">
                                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${typeBadge(l.type)}`}>
                                                    {l.type}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3.5">
                                                <span className="text-blue-600 dark:text-blue-400 font-medium">{formatTanggal(l.start_date)}</span>
                                                <span className="mx-2 text-gray-400 dark:text-gray-500 text-xs">s.d</span>
                                                <span className="text-blue-600 dark:text-blue-400 font-medium">{formatTanggal(l.end_date)}</span>
                                            </td>
                                            <td className="px-6 py-3.5 text-right">
                                                <button
                                                    onClick={() => {
                                                        if (confirm('Yakin ingin menghapus data ini? (Jika ini cuti tahunan, jatah cuti karyawan akan dikembalikan)')) {
                                                            router.delete(route('leaves.destroy', l.id));
                                                        }
                                                    }}
                                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 px-3 py-1.5 rounded-lg transition-all duration-200"
                                                >
                                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                    Hapus
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center gap-3">
                                                <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                                                    <svg className="w-6 h-6 text-gray-400 dark:text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                    </svg>
                                                </div>
                                                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Belum ada riwayat izin atau cuti</p>
                                                <p className="text-xs text-gray-400 dark:text-gray-500">Tambahkan data izin menggunakan form di samping</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </AuthenticatedLayout>
    );
}