import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';

export default function ShiftEdit({ auth, shift }) {
    // Helper: Ambil 5 karakter pertama dari waktu (12:00:00 -> 12:00) untuk input type="time"
    const formatTime = (time) => time ? time.substring(0, 5) : '';

    const { data, setData, put, processing, errors } = useForm({
        name: shift.name || '',
        start_time: formatTime(shift.start_time),
        end_time: formatTime(shift.end_time),
        break_duration: shift.break_duration || 0,
    });

    const submit = (e) => {
        e.preventDefault();
        put(route('shifts.update', shift.id));
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header="Edit Shift"
        >
            <Head title="Edit Shift" />

            <div className="py-12">
                <div className="max-w-xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg p-6">
                        <form onSubmit={submit}>

                            {/* Nama Shift */}
                            <div className="mb-4">
                                <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Nama Shift</label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={e => setData('name', e.target.value)}
                                    className="shadow border rounded w-full py-2 px-3 text-gray-700 dark:bg-gray-900 dark:text-white dark:border-gray-600 focus:outline-none focus:shadow-outline"
                                />
                                {errors.name && <div className="text-red-500 text-xs mt-1">{errors.name}</div>}
                            </div>

                            <div className="grid grid-cols-2 gap-4 mb-4">
                                {/* Jam Masuk */}
                                <div>
                                    <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Jam Masuk</label>
                                    <input
                                        type="time"
                                        value={data.start_time}
                                        onChange={e => setData('start_time', e.target.value)}
                                        className="shadow border rounded w-full py-2 px-3 text-gray-700 dark:bg-gray-900 dark:text-white dark:border-gray-600"
                                    />
                                    {errors.start_time && <div className="text-red-500 text-xs mt-1">{errors.start_time}</div>}
                                </div>

                                {/* Jam Pulang */}
                                <div>
                                    <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">Jam Pulang Fisik</label>
                                    <input
                                        type="time"
                                        value={data.end_time}
                                        onChange={e => setData('end_time', e.target.value)}
                                        className="shadow border rounded w-full py-2 px-3 text-gray-700 dark:bg-gray-900 dark:text-white dark:border-gray-600"
                                    />
                                    <p className="text-[10px] text-blue-600 dark:text-blue-400 mt-1 font-bold">
                                        *Isi jam pulang fisik (Contoh: 22:00)
                                    </p>
                                    {errors.end_time && <div className="text-red-500 text-xs mt-1">{errors.end_time}</div>}
                                </div>
                            </div>

                            {/* Durasi Istirahat */}
                            <div className="mb-6 bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded border border-yellow-200 dark:border-yellow-700">
                                <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2">
                                    Potongan Istirahat (Auto Break)
                                </label>
                                <div className="flex items-center">
                                    <input
                                        type="number"
                                        value={data.break_duration}
                                        onChange={e => setData('break_duration', e.target.value)}
                                        className="shadow border rounded w-24 py-2 px-3 text-gray-700 dark:bg-gray-900 dark:text-white dark:border-gray-600 mr-2"
                                        placeholder="0"
                                        min="0"
                                    />
                                    <span className="text-gray-600 dark:text-gray-400 font-medium">Menit</span>
                                </div>
                                <p className="text-xs text-gray-600 dark:text-gray-400 mt-2 leading-relaxed">
                                    Waktu ini akan <strong>otomatis dipotong</strong> dari jam kerja bersih.<br/>
                                    Contoh: Shift Siang istirahat 17:00-19:00 (2 Jam), isi <strong>120</strong>.<br/>
                                    Jika Shift Pagi tidak ada istirahat, biarkan <strong>0</strong>.
                                </p>
                                {errors.break_duration && <div className="text-red-500 text-xs mt-1">{errors.break_duration}</div>}
                            </div>

                            <div className="flex items-center justify-end border-t dark:border-gray-700 pt-4">
                                <Link href={route('shifts.index')} className="text-gray-600 dark:text-gray-400 mr-4 font-medium hover:text-gray-800 dark:hover:text-white transition">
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
