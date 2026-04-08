import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function Dashboard({ stats, recent_activities }) {
    return (
        <AuthenticatedLayout header="Dashboard Ikhtisar">
            <Head title="Dashboard" />

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500&display=swap');

                .dash-root { font-family: 'DM Sans', sans-serif; }

                .stat-card { position: relative; overflow: hidden; transition: transform 0.2s; }
                .stat-card:hover { transform: translateY(-2px); }
                .stat-card::before {
                    content: '';
                    position: absolute;
                    top: 0; left: 0; right: 0;
                    height: 3px;
                    border-radius: 12px 12px 0 0;
                }
                .stat-card.blue::before  { background: linear-gradient(90deg, #3b82f6, #93c5fd); }
                .stat-card.green::before { background: linear-gradient(90deg, #22c55e, #86efac); }
                .stat-card.amber::before { background: linear-gradient(90deg, #f59e0b, #fcd34d); }
                .stat-card.red::before   { background: linear-gradient(90deg, #ef4444, #fca5a5); }

                .stat-value {
                    font-family: 'Syne', sans-serif;
                    font-size: 2.2rem;
                    font-weight: 700;
                    letter-spacing: -0.04em;
                    line-height: 1;
                }
                .dash-title {
                    font-family: 'Syne', sans-serif;
                    font-size: 1.4rem;
                    font-weight: 800;
                    letter-spacing: -0.03em;
                }
                .table-title {
                    font-family: 'Syne', sans-serif;
                }

                .live-dot { animation: pulse-dot 2s infinite; }
                @keyframes pulse-dot {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.3; }
                }

                .badge-dot {
                    width: 5px; height: 5px;
                    border-radius: 50%;
                    display: inline-block;
                    flex-shrink: 0;
                }

                .activity-row { transition: background 0.15s; }
            `}</style>

            <div className="dash-root">

                {/* Top Bar */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="dash-title text-gray-900 dark:text-white">Dashboard</h1>
                        <p className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-widest mt-0.5">
                            Kehadiran Karyawan
                        </p>
                    </div>
                    <div className="hidden sm:flex items-center gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full px-4 py-2 shadow-sm">
                        <span className="live-dot w-2 h-2 rounded-full bg-green-500 flex-shrink-0"></span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                            {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                        </span>
                    </div>
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <StatCard
                        title="Total Karyawan"
                        value={stats.total_employees}
                        icon={<IconUsers />}
                        color="blue"
                        iconBg="bg-blue-50 dark:bg-blue-900/20 text-blue-500 dark:text-blue-400"
                        footer="Terdaftar aktif"
                    />
                    <StatCard
                        title="Hadir Hari Ini"
                        value={stats.present_today}
                        icon={<IconCheck />}
                        color="green"
                        iconBg="bg-green-50 dark:bg-green-900/20 text-green-500 dark:text-green-400"
                        footer="Tepat waktu"
                    />
                    <StatCard
                        title="Terlambat"
                        value={stats.late_today}
                        icon={<IconClock />}
                        color="amber"
                        iconBg="bg-amber-50 dark:bg-amber-900/20 text-amber-500 dark:text-amber-400"
                        footer="Melewati jam masuk"
                    />
                    <StatCard
                        title="Belum Hadir / Alpha"
                        value={stats.alpha_today}
                        icon={<IconX />}
                        color="red"
                        iconBg="bg-red-50 dark:bg-red-900/20 text-red-500 dark:text-red-400"
                        footer="Tidak ada keterangan"
                    />
                </div>

                {/* Recent Activity Table */}
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-sm">

                    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
                        <h3 className="table-title text-sm font-semibold text-gray-800 dark:text-gray-100">
                            Aktivitas Absensi Terakhir
                        </h3>
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-full px-3 py-1 uppercase tracking-wide">
                            <span className="live-dot w-1.5 h-1.5 rounded-full bg-green-500 dark:bg-green-400"></span>
                            Live
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full">
                            <thead>
                                <tr className="bg-gray-50 dark:bg-gray-900/40">
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-widest">Karyawan</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-widest">Shift</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-widest">Waktu</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-widest">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
                                {recent_activities.length > 0 ? (
                                    recent_activities.map((log) => (
                                        <tr key={log.id} className="activity-row hover:bg-gray-50 dark:hover:bg-gray-700/30">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-xs font-semibold text-gray-500 dark:text-gray-400 flex-shrink-0">
                                                        {log.employee.split(' ').map(w => w[0]).slice(0, 2).join('')}
                                                    </div>
                                                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                                                        {log.employee}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                                                {log.shift}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400 font-mono">
                                                {log.time}
                                            </td>
                                            <td className="px-6 py-4">
                                                <StatusBadge status={log.status} />
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-12 text-center text-sm text-gray-400 dark:text-gray-500">
                                            Belum ada aktivitas hari ini.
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

function StatCard({ title, value, icon, color, iconBg, footer }) {
    return (
        <div className={`stat-card ${color} bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-5 shadow-sm`}>
            <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-widest leading-tight">
                    {title}
                </p>
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${iconBg}`}>
                    {icon}
                </div>
            </div>
            <p className="stat-value text-gray-900 dark:text-white mb-3">{value}</p>
            <div className="h-px bg-gray-100 dark:bg-gray-700 mb-2.5" />
            <p className="text-xs text-gray-400 dark:text-gray-500">{footer}</p>
        </div>
    );
}

function StatusBadge({ status }) {
    const variants = {
        'HADIR':      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold uppercase tracking-wide border bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800',
        'TERLAMBAT':  'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold uppercase tracking-wide border bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800',
        'ALPHA':      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold uppercase tracking-wide border bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800',
        'KURANG JAM': 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold uppercase tracking-wide border bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800',
    };
    const dotColor = {
        'HADIR': 'bg-green-500', 'TERLAMBAT': 'bg-amber-500',
        'ALPHA': 'bg-red-500', 'KURANG JAM': 'bg-orange-500',
    };
    const cls = variants[status] || 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold uppercase tracking-wide border bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-600';
    const dot = dotColor[status] || 'bg-gray-400';

    return (
        <span className={cls}>
            <span className={`badge-dot ${dot}`}></span>
            {status}
        </span>
    );
}

// Icons
const IconUsers = () => <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
const IconCheck = () => <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const IconClock = () => <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const IconX    = () => <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;