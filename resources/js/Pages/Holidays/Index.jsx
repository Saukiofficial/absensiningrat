import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';

export default function Holidays({ auth, holidays }) {
    const { data, setData, post, processing, reset, errors } = useForm({
        name: '', holiday_date: '', description: ''
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('holidays.store'), { onSuccess: () => reset() });
    };

    return (
        <AuthenticatedLayout header="Manajemen Hari Libur">
            <Head title="Hari Libur" />
            <div className="py-12 max-w-7xl mx-auto sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Form Input */}
                <div className="bg-white p-6 shadow-sm rounded-lg md:col-span-1 h-fit">
                    <h3 className="font-bold text-lg mb-4">Tambah Libur</h3>
                    <form onSubmit={submit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium">Tanggal</label>
                            <input type="date" className="w-full rounded border-gray-300" value={data.holiday_date} onChange={e => setData('holiday_date', e.target.value)} />
                            {errors.holiday_date && <p className="text-red-500 text-xs mt-1">{errors.holiday_date}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Nama Libur (Ex: Idul Fitri)</label>
                            <input type="text" className="w-full rounded border-gray-300" value={data.name} onChange={e => setData('name', e.target.value)} />
                            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                        </div>
                        <button type="submit" disabled={processing} className="w-full bg-indigo-600 text-white rounded py-2">Simpan Hari Libur</button>
                    </form>
                </div>

                {/* Tabel Data */}
                <div className="bg-white p-6 shadow-sm rounded-lg md:col-span-2">
                    <h3 className="font-bold text-lg mb-4">Daftar Hari Libur</h3>
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-100">
                            <tr><th className="p-3">Tanggal</th><th className="p-3">Nama Libur</th><th className="p-3 text-right">Aksi</th></tr>
                        </thead>
                        <tbody>
                            {holidays.map(h => (
                                <tr key={h.id} className="border-b">
                                    <td className="p-3 font-bold text-red-500">{h.holiday_date}</td>
                                    <td className="p-3">{h.name}</td>
                                    <td className="p-3 text-right">
                                        <button onClick={() => router.delete(route('holidays.destroy', h.id))} className="text-red-600 font-bold">Hapus</button>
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