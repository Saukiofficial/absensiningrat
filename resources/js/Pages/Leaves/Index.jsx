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

    return (
        <AuthenticatedLayout header="Data Izin & Cuti Karyawan">
            <Head title="Izin & Cuti" />
            <div className="py-12 max-w-7xl mx-auto sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">

                {/* Form Input */}
                <div className="bg-white p-6 shadow-sm rounded-lg md:col-span-1 h-fit">
                    <h3 className="font-bold text-lg mb-4">Input Izin Karyawan</h3>
                    <form onSubmit={submit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium">Karyawan</label>
                            <select className="w-full rounded border-gray-300" value={data.employee_id} onChange={e => setData('employee_id', e.target.value)}>
                                <option value="">- Pilih Karyawan -</option>
                                {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
                            </select>
                            {errors.employee_id && <p className="text-red-500 text-xs mt-1">{errors.employee_id}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Tipe Izin</label>
                            <select className="w-full rounded border-gray-300 font-bold" value={data.type} onChange={e => setData('type', e.target.value)}>
                                <option value="IZIN" className="text-blue-600">Izin Keperluan</option>
                                <option value="SAKIT" className="text-yellow-600">Sakit</option>
                                <option value="CUTI" className="text-green-600">Cuti Tahunan</option>
                            </select>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <label className="block text-sm font-medium">Mulai</label>
                                <input type="date" className="w-full rounded border-gray-300 text-sm" value={data.start_date} onChange={e => setData('start_date', e.target.value)} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium">Sampai</label>
                                <input type="date" className="w-full rounded border-gray-300 text-sm" value={data.end_date} onChange={e => setData('end_date', e.target.value)} />
                            </div>
                        </div>
                        <button type="submit" disabled={processing} className="w-full bg-indigo-600 text-white rounded py-2">Simpan Izin</button>
                    </form>
                </div>

                {/* Tabel Data */}
                <div className="bg-white p-6 shadow-sm rounded-lg md:col-span-2 overflow-x-auto">
                    <h3 className="font-bold text-lg mb-4">Riwayat Izin & Cuti</h3>
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-100">
                            <tr><th className="p-3">Karyawan</th><th className="p-3">Tipe</th><th className="p-3">Tanggal</th><th className="p-3">Aksi</th></tr>
                        </thead>
                        <tbody>
                            {leaves.map(l => (
                                <tr key={l.id} className="border-b">
                                    <td className="p-3 font-medium">{l.employee?.name}</td>
                                    <td className="p-3 font-bold text-indigo-600">{l.type}</td>
                                    <td className="p-3">{l.start_date} s.d {l.end_date}</td>
                                    <td className="p-3">
                                        <button onClick={() => router.delete(route('leaves.destroy', l.id))} className="text-red-600 hover:underline">Hapus</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}