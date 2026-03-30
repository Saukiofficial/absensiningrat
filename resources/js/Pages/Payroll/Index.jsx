import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

export default function PayrollIndex({ auth, payrollData, currentMonth }) {
    const [month, setMonth] = useState(currentMonth);

    const handleMonthChange = (e) => {
        setMonth(e.target.value);
        router.get(route('payroll.index'), { month: e.target.value }, { preserveState: true });
    };

    const formatRupiah = (num) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);

    return (
        <AuthenticatedLayout header="Penggajian (Payroll)">
            <Head title="Payroll" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white dark:bg-gray-800 shadow-sm sm:rounded-lg p-6">

                        {/* Filter Bulan */}
                        <div className="flex items-center gap-4 mb-6">
                            <label className="text-gray-700 dark:text-gray-300 font-bold">Periode Gaji:</label>
                            <input
                                type="month"
                                value={month}
                                onChange={handleMonthChange}
                                className="border-gray-300 rounded shadow-sm"
                            />
                        </div>

                        {/* Tabel Gaji */}
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Karyawan</th>
                                        <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase">Gaji Pokok</th>
                                        <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase">Potongan (Telat/Alpha)</th>
                                        <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase">Total Diterima (THP)</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200">
                                    {payrollData.map((item) => (
                                        <tr key={item.id}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900 dark:text-white">{item.name}</div>
                                                <div className="text-xs text-gray-500">{item.position}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-900 dark:text-white">
                                                {formatRupiah(item.base_salary)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-red-500 font-medium">
                                                - {formatRupiah(item.total_deduction)}
                                                <div className="text-[10px] text-gray-400">
                                                    (Telat: {item.late_count}x | Alpha: {item.alpha_count}x)
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold text-green-600">
                                                {formatRupiah(item.net_salary)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
