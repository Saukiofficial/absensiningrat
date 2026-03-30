import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

// Props 'attendanceData' dan 'currentDate' dikirim dari DailyAttendanceController
export default function Daily({ auth, attendanceData, currentDate }) {

    // State tanggal diinisialisasi dengan data dari server
    const [date, setDate] = useState(currentDate);

    // Handle saat user ganti tanggal
    const handleDateChange = (e) => {
        const newDate = e.target.value;
        setDate(newDate);

        // Reload halaman dengan parameter tanggal baru menggunakan Inertia router
        // preserveState: true menjaga scroll position agar tidak loncat ke atas
        router.get(route('attendance.daily'), { date: newDate }, { preserveState: true });
    };

    return (
        <AuthenticatedLayout header="Absensi Harian">
            <Head title="Absensi Harian" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6">

                            {/* --- FILTER SECTION --- */}
                            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                                <div>
                                    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                                        Data Tanggal: <span className="font-bold text-indigo-600 dark:text-indigo-400 ml-1">{date}</span>
                                    </h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                        Menampilkan data absensi real-time untuk tanggal yang dipilih.
                                    </p>
                                </div>

                                <div className="flex items-center gap-3">
                                    <label htmlFor="date_filter" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Pilih Tanggal:
                                    </label>
                                    <input
                                        id="date_filter"
                                        type="date"
                                        value={date}
                                        onChange={handleDateChange}
                                        className="border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                    />
                                </div>
                            </div>

                            {/* --- TABLE SECTION --- */}
                            <div className="overflow-x-auto border rounded-lg dark:border-gray-700">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-700">
                                        <tr>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Karyawan
                                            </th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Shift
                                            </th>
                                            <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Jam Masuk
                                            </th>
                                            <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Jam Pulang
                                            </th>
                                            <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Telat (Menit)
                                            </th>
                                            <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Status
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                        {attendanceData && attendanceData.length > 0 ? (
                                            attendanceData.map((item) => (
                                                <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                            {item.name}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-gray-500 dark:text-gray-300">
                                                            {item.shift}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                                        <div className="text-sm font-mono text-gray-900 dark:text-white bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded inline-block">
                                                            {item.in}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                                        <div className="text-sm font-mono text-gray-900 dark:text-white bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded inline-block">
                                                            {item.out}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                                        {item.late > 0 ? (
                                                            <span className="text-sm font-bold text-red-600 dark:text-red-400">
                                                                {item.late} m
                                                            </span>
                                                        ) : (
                                                            <span className="text-sm text-gray-400">-</span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full
                                                            ${item.status === 'HADIR' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' :
                                                              item.status === 'TERLAMBAT' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
                                                              item.status === 'ALPHA' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300' :
                                                              item.status === 'KURANG JAM' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300' :
                                                              'bg-gray-100 text-gray-800'}`}>
                                                            {item.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6" className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                                                    <div className="flex flex-col items-center justify-center">
                                                        <svg className="h-12 w-12 text-gray-400 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                        </svg>
                                                        <p className="text-lg font-medium">Belum ada data absensi</p>
                                                        <p className="text-sm mt-1">Belum ada karyawan yang melakukan Tap IN pada tanggal ini.</p>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
