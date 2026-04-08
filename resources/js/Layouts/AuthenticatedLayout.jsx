import { useState, useEffect } from 'react';
import ApplicationLogo from '@/Components/ApplicationLogo';
import Dropdown from '@/Components/Dropdown';
import { Link, usePage } from '@inertiajs/react';

export default function Authenticated({ header, children }) {
    const [showingSidebar, setShowingSidebar] = useState(false);
    const [darkMode, setDarkMode] = useState(false);

    // Ambil user dengan aman
    const { auth } = usePage().props;
    const user = auth?.user;

    // Theme Logic
    useEffect(() => {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            setDarkMode(true);
            document.documentElement.classList.add('dark');
        } else {
            setDarkMode(false);
            document.documentElement.classList.remove('dark');
        }
    }, []);

    const toggleTheme = () => {
        setDarkMode(!darkMode);
        if (!darkMode) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors duration-300">
            {/* SIDEBAR */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 shadow-xl transform transition-transform duration-300 ease-in-out ${showingSidebar ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
                <div className="flex items-center justify-center h-16 border-b border-gray-200 dark:border-gray-700 bg-indigo-600 dark:bg-gray-900">
                    <Link href="/" className="flex items-center gap-2 text-white">
                        <ApplicationLogo className="block h-8 w-auto fill-current text-white" />
                        <span className="text-xl font-bold">NingratNet HR</span>
                    </Link>
                </div>

                <nav className="mt-6 px-4 space-y-1 overflow-y-auto h-[calc(100vh-8rem)] scrollbar-hide">
                    {/* DASHBOARD */}
                    <SidebarLink href={route('dashboard')} active={route().current('dashboard')} icon={<IconHome />}>
                        Dashboard
                    </SidebarLink>

                    {/* MASTER DATA */}
                    <div className="pt-4 pb-2">
                        <p className="px-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">Master Data</p>
                    </div>
                    <SidebarLink href={route('shifts.index')} active={route().current('shifts.*')} icon={<IconClock />}>
                        Master Shift
                    </SidebarLink>
                    <SidebarLink href={route('employees.index')} active={route().current('employees.*')} icon={<IconUsers />}>
                        Master Karyawan
                    </SidebarLink>
                    <SidebarLink href={route('holidays.index')} active={route().current('holidays.*')} icon={<IconCalendar />}>
                        Hari Libur
                    </SidebarLink>
                    <SidebarLink href={route('leaves.index')} active={route().current('leaves.*')} icon={<IconDocument />}>
                        Data Izin / Cuti
                    </SidebarLink>

                    {/* ABSENSI & LAPORAN */}
                    <div className="pt-4 pb-2">
                        <p className="px-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">Absensi & Laporan</p>
                    </div>
                    <SidebarLink href={route('attendance.daily')} active={route().current('attendance.daily')} icon={<IconCalendar />}>
                        Absensi Harian
                    </SidebarLink>
                    <SidebarLink href={route('reports.monthly')} active={route().current('reports.monthly')} icon={<IconDocument />}>
                        Rekap Bulanan
                    </SidebarLink>

                    {/* PENGGAJIAN (Baru Ditambahkan) */}
                    <SidebarLink href={route('payroll.index')} active={route().current('payroll.*')} icon={<IconCash />}>
                        Penggajian (Payroll)
                    </SidebarLink>

                    {/* KEUANGAN & SISTEM */}
                    <div className="pt-4 pb-2">
                        <p className="px-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">Konfigurasi</p>
                    </div>
                    <SidebarLink href={route('penalties.index')} active={route().current('penalties.*')} icon={<IconMoney />}>
                        Denda & Penalti
                    </SidebarLink>
                    <SidebarLink href={route('roles.index')} active={route().current('roles.*')} icon={<IconLock />}>
                        Role & Permission
                    </SidebarLink>
                </nav>

                {/* User Info */}
                <div className="absolute bottom-0 w-full border-t border-gray-200 dark:border-gray-700 p-4 bg-gray-50 dark:bg-gray-800">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white text-sm font-bold">
                            {user?.name?.charAt(0) || 'U'}
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{user?.name}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">Administrator</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* MOBILE OVERLAY */}
            {showingSidebar && <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setShowingSidebar(false)}></div>}

            {/* MAIN CONTENT */}
            <div className="md:ml-64 flex flex-col min-h-screen">
                <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-30 h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8">
                    <button onClick={() => setShowingSidebar(!showingSidebar)} className="p-2 rounded-md text-gray-500 md:hidden">
                        <svg className="h-6 w-6" stroke="currentColor" fill="none" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
                    </button>
                    <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 hidden sm:block">{header || 'Dashboard'}</h2>
                    <div className="flex items-center gap-4">
                        <button onClick={toggleTheme} className="p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 rounded-full">
                            {darkMode ? <IconSun /> : <IconMoon />}
                        </button>
                        <div className="relative">
                            <Dropdown>
                                <Dropdown.Trigger>
                                    <button className="flex items-center text-sm font-medium text-gray-500 dark:text-gray-300 hover:text-gray-700 focus:outline-none transition duration-150 ease-in-out">
                                        {user?.name}
                                        <svg className="ms-1 h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                                    </button>
                                </Dropdown.Trigger>
                                <Dropdown.Content>
                                    <Dropdown.Link href={route('profile.edit')}>Profile</Dropdown.Link>
                                    <Dropdown.Link href={route('logout')} method="post" as="button">Log Out</Dropdown.Link>
                                </Dropdown.Content>
                            </Dropdown>
                        </div>
                    </div>
                </header>
                <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">{children}</main>
            </div>
        </div>
    );
}

function SidebarLink({ href, active, children, icon }) {
    return (
        <Link href={href} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${active ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 shadow-sm' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white'}`}>
            <span className={`w-5 h-5 ${active ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 dark:text-gray-500'}`}>{icon}</span>
            {children}
        </Link>
    );
}

// Icons (SVG)
const IconHome = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>;
const IconUsers = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>;
const IconClock = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const IconCalendar = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
const IconDocument = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
const IconMoney = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const IconLock = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>;
const IconSun = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>;
const IconMoon = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>;
// Ikon Cash (Untuk Payroll)
const IconCash = () => <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>;