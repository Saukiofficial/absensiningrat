import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import axios from 'axios';

export default function Monthly({ auth, report_data, current_month }) {
    const [month, setMonth] = useState(current_month);
    
    // State untuk Modal Detail
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [detailData, setDetailData] = useState(null);

    // Handle perubahan filter bulan
    const handleMonthChange = (e) => {
        const newMonth = e.target.value;
        setMonth(newMonth);
        router.get(route('reports.monthly'), { month: newMonth }, { preserveState: true });
    };

    // Format Rupiah
    const formatRupiah = (number) => {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number);
    }

    // Fungsi membuka Modal Detail
    const openDetail = async (employeeId) => {
        setIsLoading(true);
        setIsModalOpen(true);
        setDetailData(null);

        try {
            const response = await axios.get(route('reports.detail', employeeId), {
                params: { month: month }
            });
            setDetailData(response.data);
        } catch (error) {
            console.error("Gagal mengambil data detail", error);
            alert("Terjadi kesalahan saat mengambil data.");
            setIsModalOpen(false);
        } finally {
            setIsLoading(false);
        }
    };

    // Fungsi Cetak Laporan Perorangan (Print Window)
    const printDetail = () => {
        if (!detailData) return;

        const printWindow = window.open('', '', 'height=600,width=800');
        printWindow.document.write('<html><head><title>Laporan Absensi Perorangan</title>');
        printWindow.document.write('<style>');
        printWindow.document.write(`
            body { font-family: sans-serif; padding: 20px; }
            h2, h3, h4 { text-align: center; margin: 5px 0; }
            .header { margin-bottom: 20px; border-bottom: 2px solid #000; padding-bottom: 10px; }
            .info { margin-bottom: 15px; width: 100%; }
            .info td { padding: 2px; }
            table.data { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12px; }
            table.data th, table.data td { border: 1px solid #000; padding: 6px; text-align: left; }
            table.data th { background-color: #f0f0f0; }
            .text-right { text-align: right; }
            .text-center { text-align: center; }
            .footer { margin-top: 40px; text-align: right; }
            .status-late { color: red; font-weight: bold; }
            .status-izin { color: blue; font-weight: bold; }
            .status-sakit { color: orange; font-weight: bold; }
            .status-cuti { color: green; font-weight: bold; }
        `);
        printWindow.document.write('</style></head><body>');
        
        // Header
        printWindow.document.write('<div class="header">');
        printWindow.document.write('<h2>PT NINGRAT SEJAHTERA</h2>');
        printWindow.document.write('<h4>LAPORAN ABSENSI KARYAWAN</h4>');
        printWindow.document.write(`<h4>Periode: ${detailData.month_label}</h4>`);
        printWindow.document.write('</div>');

        // Info Karyawan
        printWindow.document.write('<table class="info">');
        printWindow.document.write(`<tr><td width="150"><strong>Nama Karyawan</strong></td><td>: ${detailData.employee.name}</td></tr>`);
        printWindow.document.write(`<tr><td><strong>NIK</strong></td><td>: ${detailData.employee.code}</td></tr>`);
        printWindow.document.write(`<tr><td><strong>Jabatan</strong></td><td>: ${detailData.employee.position || '-'}</td></tr>`);
        printWindow.document.write('</table>');

        // Tabel Detail
        printWindow.document.write('<table class="data">');
        printWindow.document.write('<thead><tr><th>Tanggal</th><th>Shift</th><th>Masuk</th><th>Pulang</th><th>Status</th><th class="text-right">Denda (Rp)</th></tr></thead>');
        printWindow.document.write('<tbody>');
        
        detailData.summaries.forEach(log => {
            let statusClass = '';
            if(log.status === 'TERLAMBAT' || log.status === 'ALPHA') statusClass = 'status-late';
            else if(log.status === 'IZIN') statusClass = 'status-izin';
            else if(log.status === 'SAKIT') statusClass = 'status-sakit';
            else if(log.status === 'CUTI') statusClass = 'status-cuti';

            printWindow.document.write(`<tr>
                <td>${log.date}</td>
                <td>${log.shift}</td>
                <td class="text-center">${log.in}</td>
                <td class="text-center">${log.out}</td>
                <td class="text-center ${statusClass}">${log.status}</td>
                <td class="text-right">${new Intl.NumberFormat('id-ID').format(log.penalty)}</td>
            </tr>`);
        });

        printWindow.document.write('</tbody>');
        printWindow.document.write(`<tfoot><tr><td colspan="5" class="text-right"><strong>TOTAL DENDA</strong></td><td class="text-right"><strong>Rp ${new Intl.NumberFormat('id-ID').format(detailData.total_penalty)}</strong></td></tr></tfoot>`);
        printWindow.document.write('</table>');

        // Footer Tanda Tangan
        printWindow.document.write('<div class="footer">');
        printWindow.document.write(`Dicetak pada: ${new Date().toLocaleDateString('id-ID')}<br><br><br><br>`);
        printWindow.document.write('( __________________________ )<br>HRD Manager');
        printWindow.document.write('</div>');

        printWindow.document.write('</body></html>');
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => { printWindow.print(); }, 500);
    };

    return (
        <AuthenticatedLayout header="Rekap Bulanan">
            <Head title="Rekap Bulanan" />

            <div className="py-12">
                <div className="max-w-full mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6">
                            
                             {/* --- FILTER & EXPORT SECTION --- */}
                             <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                                <div className="flex items-center gap-4">
                                    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                                        Periode:
                                    </h3>
                                    <input 
                                        type="month" 
                                        value={month}
                                        onChange={handleMonthChange}
                                        className="border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                    />
                                </div>
                                <div className="flex gap-2">
                                    <a 
                                        href={route('reports.export.excel', { month })} 
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded text-sm shadow flex items-center gap-2"
                                    >
                                        Excel
                                    </a>
                                    <a 
                                        href={route('reports.export.pdf', { month })} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded text-sm shadow flex items-center gap-2"
                                    >
                                        PDF
                                    </a>
                                </div>
                            </div>

                            {/* --- TABEL UTAMA --- */}
                            <div className="overflow-x-auto border rounded-lg dark:border-gray-700">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-700">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Karyawan</th>
                                            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Hadir</th>
                                            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Izin</th>
                                            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Sakit</th>
                                            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Cuti</th>
                                            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Alpha</th>
                                            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Telat (Kali)</th>
                                            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Jam Telat</th>
                                            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Total Denda</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                        {report_data.length > 0 ? (
                                            report_data.map((item) => (
                                                <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                                                    <td className="px-4 py-4 whitespace-nowrap text-sm">
                                                        <button 
                                                            onClick={() => openDetail(item.id)}
                                                            className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline focus:outline-none text-left"
                                                        >
                                                            {item.name}
                                                        </button>
                                                    </td>
                                                    <td className="px-4 py-4 whitespace-nowrap text-sm text-center font-bold text-green-600 dark:text-green-400">
                                                        {item.present} / {item.total_days}
                                                    </td>
                                                    <td className="px-4 py-4 whitespace-nowrap text-sm text-center text-blue-600 font-semibold">
                                                        {item.izin}
                                                    </td>
                                                    <td className="px-4 py-4 whitespace-nowrap text-sm text-center text-orange-500 font-semibold">
                                                        {item.sakit}
                                                    </td>
                                                    <td className="px-4 py-4 whitespace-nowrap text-sm text-center text-green-500 font-semibold">
                                                        {item.cuti}
                                                    </td>
                                                    <td className="px-4 py-4 whitespace-nowrap text-sm text-center font-bold text-red-600">
                                                        {item.alpha}
                                                    </td>
                                                    <td className="px-4 py-4 whitespace-nowrap text-sm text-center font-bold text-yellow-600">
                                                        {item.late_count}
                                                    </td>
                                                    <td className="px-4 py-4 whitespace-nowrap text-sm text-center text-gray-500 dark:text-gray-400">
                                                        {item.total_late_hours} Jam
                                                    </td>
                                                    <td className="px-4 py-4 whitespace-nowrap text-sm text-right font-mono font-bold text-red-600">
                                                        {formatRupiah(item.penalty)}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="9" className="px-6 py-10 text-center text-gray-500 dark:text-gray-400">
                                                    Tidak ada data absensi untuk periode ini.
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

            {/* --- MODAL DETAIL & PRINT (Tetap Sama) --- */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
                    <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                        {/* Background Overlay */}
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setIsModalOpen(false)}></div>

                        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

                        <div className="inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
                            <div className="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                                <div className="flex justify-between items-start border-b border-gray-200 dark:border-gray-700 pb-3 mb-4">
                                    <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white" id="modal-title">
                                        Detail Absensi: <span className="text-indigo-600">{detailData?.employee?.name}</span>
                                    </h3>
                                    <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-500 focus:outline-none">
                                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>

                                {isLoading ? (
                                    <div className="text-center py-12">
                                        <svg className="animate-spin h-8 w-8 text-indigo-600 mx-auto mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        <p className="text-gray-500">Memuat data...</p>
                                    </div>
                                ) : detailData ? (
                                    <div className="mt-2">
                                        {/* Info Singkat */}
                                        <div className="grid grid-cols-2 gap-4 mb-4 text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-700/50 p-3 rounded">
                                            <div><strong>NIK:</strong> {detailData.employee.code}</div>
                                            <div><strong>Jabatan:</strong> {detailData.employee.position || '-'}</div>
                                            <div><strong>Periode:</strong> {detailData.month_label}</div>
                                            <div><strong>Total Denda:</strong> <span className="text-red-500 font-bold">{formatRupiah(detailData.total_penalty)}</span></div>
                                        </div>

                                        {/* Tabel Detail */}
                                        <div className="overflow-auto max-h-96 border rounded-lg dark:border-gray-700">
                                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                                <thead className="bg-gray-50 dark:bg-gray-700 sticky top-0">
                                                    <tr>
                                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300">Tanggal</th>
                                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300">Shift</th>
                                                        <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-300">In</th>
                                                        <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-300">Out</th>
                                                        <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-300">Status</th>
                                                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-300">Denda</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                                    {detailData.summaries.map((log, idx) => (
                                                        <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                                            <td className="px-4 py-2 text-sm text-gray-900 dark:text-white">
                                                                {log.date} <span className="text-xs text-gray-500">({log.day})</span>
                                                            </td>
                                                            <td className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400">{log.shift}</td>
                                                            <td className="px-4 py-2 text-sm text-center text-gray-900 dark:text-white font-mono">{log.in}</td>
                                                            <td className="px-4 py-2 text-sm text-center text-gray-900 dark:text-white font-mono">{log.out}</td>
                                                            <td className="px-4 py-2 text-sm text-center">
                                                                <span className={`px-2 py-0.5 rounded text-xs font-bold 
                                                                    ${log.status === 'HADIR' ? 'bg-green-100 text-green-800' : 
                                                                      log.status === 'IZIN' ? 'bg-blue-100 text-blue-800' :
                                                                      log.status === 'SAKIT' ? 'bg-orange-100 text-orange-800' :
                                                                      log.status === 'CUTI' ? 'bg-teal-100 text-teal-800' :
                                                                      log.status === 'TERLAMBAT' ? 'bg-yellow-100 text-yellow-800' : 
                                                                      'bg-red-100 text-red-800'}`}>
                                                                    {log.status}
                                                                </span>
                                                            </td>
                                                            <td className="px-4 py-2 text-sm text-right text-red-600 font-mono">
                                                                {log.penalty > 0 ? formatRupiah(log.penalty) : '-'}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center py-6 text-red-500">Gagal memuat data atau data kosong.</div>
                                )}
                            </div>
                            
                            {/* Footer Modal */}
                            <div className="bg-gray-50 dark:bg-gray-700 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse gap-2">
                                <button
                                    type="button"
                                    onClick={printDetail}
                                    disabled={!detailData}
                                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
                                >
                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>
                                    Cetak Laporan
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                                >
                                    Tutup
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}