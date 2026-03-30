import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { useState, useEffect } from 'react';

export default function Penalties({ auth, penaltyConfig }) {
    // Gunakan useForm untuk mengelola state form dan submission
    const { data, setData, post, processing, errors, recentlySuccessful } = useForm({
        late_fee_per_hour: penaltyConfig?.late_fee_per_hour || 12019,
        max_late_fee_per_day: penaltyConfig?.max_late_fee_per_day || 50000,
        alpha_fine: penaltyConfig?.alpha_fine || 50000,
    });

    // State untuk kalkulator simulasi (hanya di sisi client)
    const [simulation, setSimulation] = useState({
        lateMinutes: 16,
        result: 0
    });

    // Fungsi simulasi sederhana
    useEffect(() => {
        if (simulation.lateMinutes <= 15) {
            setSimulation(prev => ({ ...prev, result: 0 }));
            return;
        }

        const hours = Math.ceil(simulation.lateMinutes / 60);
        const fine = hours * data.late_fee_per_hour;
        const cappedFine = Math.min(fine, data.max_late_fee_per_day);

        setSimulation(prev => ({ ...prev, result: cappedFine }));
    }, [simulation.lateMinutes, data.late_fee_per_hour, data.max_late_fee_per_day]);

    const submit = (e) => {
        e.preventDefault();
        post(route('penalties.update'), {
            preserveScroll: true,
        });
    };

    const formatRupiah = (number) => {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number);
    }

    return (
        <AuthenticatedLayout header="Konfigurasi Denda & Penalti">
            <Head title="Denda & Penalti" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">

                    {/* --- Card Form Konfigurasi --- */}
                    <div className="bg-white dark:bg-gray-800 shadow sm:rounded-lg p-6 transition-colors duration-300">
                        <header>
                            <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100">Aturan Denda</h2>
                            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                                Atur nominal denda untuk keterlambatan dan ketidakhadiran (Alpha).
                            </p>
                        </header>

                        <form onSubmit={submit} className="mt-6 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Input Denda Per Jam */}
                                <div>
                                    <label className="block font-medium text-sm text-gray-700 dark:text-gray-300">
                                        Denda Keterlambatan (Per Jam)
                                    </label>
                                    <div className="mt-1 flex rounded-md shadow-sm">
                                        <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-300 text-sm">
                                            Rp
                                        </span>
                                        <input
                                            type="number"
                                            value={data.late_fee_per_hour}
                                            onChange={e => setData('late_fee_per_hour', e.target.value)}
                                            className="focus:ring-indigo-500 focus:border-indigo-500 flex-1 block w-full rounded-none rounded-r-md sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
                                            min="0"
                                        />
                                    </div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                        Dibulatkan ke atas setiap 1 jam keterlambatan (setelah toleransi).
                                    </p>
                                    {errors.late_fee_per_hour && <div className="text-red-500 text-xs mt-1">{errors.late_fee_per_hour}</div>}
                                </div>

                                {/* Input Maksimal Denda */}
                                <div>
                                    <label className="block font-medium text-sm text-gray-700 dark:text-gray-300">
                                        Maksimal Denda Keterlambatan (Per Hari)
                                    </label>
                                    <div className="mt-1 flex rounded-md shadow-sm">
                                        <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-300 text-sm">
                                            Rp
                                        </span>
                                        <input
                                            type="number"
                                            value={data.max_late_fee_per_day}
                                            onChange={e => setData('max_late_fee_per_day', e.target.value)}
                                            className="focus:ring-indigo-500 focus:border-indigo-500 flex-1 block w-full rounded-none rounded-r-md sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
                                            min="0"
                                        />
                                    </div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                        Batas maksimal potongan gaji per hari meskipun telat berjam-jam.
                                    </p>
                                    {errors.max_late_fee_per_day && <div className="text-red-500 text-xs mt-1">{errors.max_late_fee_per_day}</div>}
                                </div>

                                {/* Input Denda Alpha */}
                                <div>
                                    <label className="block font-medium text-sm text-gray-700 dark:text-gray-300">
                                        Denda Alpha / Mangkir (Flat)
                                    </label>
                                    <div className="mt-1 flex rounded-md shadow-sm">
                                        <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-300 text-sm">
                                            Rp
                                        </span>
                                        <input
                                            type="number"
                                            value={data.alpha_fine}
                                            onChange={e => setData('alpha_fine', e.target.value)}
                                            className="focus:ring-indigo-500 focus:border-indigo-500 flex-1 block w-full rounded-none rounded-r-md sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
                                            min="0"
                                        />
                                    </div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                        Potongan tetap jika tidak hadir tanpa keterangan.
                                    </p>
                                    {errors.alpha_fine && <div className="text-red-500 text-xs mt-1">{errors.alpha_fine}</div>}
                                </div>
                            </div>

                            {/* Tombol Simpan */}
                            <div className="flex items-center gap-4">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded transition shadow-md disabled:opacity-50"
                                >
                                    {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                                </button>

                                {recentlySuccessful && (
                                    <p className="text-sm text-green-600 dark:text-green-400">
                                        Berhasil disimpan!
                                    </p>
                                )}
                            </div>
                        </form>
                    </div>

                    {/* --- Card Simulasi Real-time --- */}
                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6 transition-colors duration-300">
                        <h3 className="text-lg font-medium text-blue-900 dark:text-blue-100 flex items-center gap-2">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
                            Simulasi Perhitungan Real-time
                        </h3>

                        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                            <div>
                                <label className="block text-sm font-medium text-blue-800 dark:text-blue-200 mb-1">
                                    Coba Input Menit Keterlambatan:
                                </label>
                                <input
                                    type="number"
                                    value={simulation.lateMinutes}
                                    onChange={(e) => setSimulation({...simulation, lateMinutes: parseInt(e.target.value) || 0})}
                                    className="w-full border-blue-300 dark:border-blue-700 dark:bg-blue-900/50 dark:text-white rounded-md focus:ring-blue-500 focus:border-blue-500"
                                />
                                <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                                    *Toleransi 15 menit pertama gratis.
                                </p>
                            </div>

                            <div className="bg-white dark:bg-gray-800 p-4 rounded-md shadow-sm border border-blue-100 dark:border-blue-900">
                                <p className="text-sm text-gray-500 dark:text-gray-400">Estimasi Denda:</p>
                                <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                                    {formatRupiah(simulation.result)}
                                </p>
                                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                                    {simulation.lateMinutes <= 15
                                        ? '(Masih dalam toleransi)'
                                        : simulation.result >= data.max_late_fee_per_day
                                            ? '(Mencapai batas maksimal harian)'
                                            : `(Dihitung ${Math.ceil(simulation.lateMinutes / 60)} Jam x ${formatRupiah(data.late_fee_per_hour)})`
                                    }
                                </p>
                            </div>
                        </div>

                        <ul className="mt-6 list-disc list-inside text-sm text-blue-700 dark:text-blue-300 space-y-1 bg-white/50 dark:bg-black/20 p-4 rounded-lg">
                            <li><strong>Aturan 1:</strong> Keterlambatan di bawah 15 menit = Rp 0.</li>
                            <li><strong>Aturan 2:</strong> Lewat 15 menit, dihitung per jam (dibulatkan ke atas).</li>
                            <li><strong>Aturan 3:</strong> Jika total denda melebihi batas maksimal, yang diambil adalah batas maksimalnya.</li>
                        </ul>
                    </div>

                </div>
            </div>
        </AuthenticatedLayout>
    );
}
