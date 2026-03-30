import { useState, useEffect } from 'react';
import Dropdown from '@/Components/Dropdown';
import { Link, usePage } from '@inertiajs/react';

export default function Authenticated({ header, children }) {
    const [showingSidebar, setShowingSidebar] = useState(false);
    const [darkMode, setDarkMode] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);

    const { auth } = usePage().props;
    const user = auth?.user;

    // Theme Logic
    useEffect(() => {
        const savedTheme = localStorage.getItem('theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

        if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
            setDarkMode(true);
            document.documentElement.classList.add('dark');
        } else {
            setDarkMode(false);
            document.documentElement.classList.remove('dark');
        }
    }, []);

    // Scroll Detection for Header Shadow
    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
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
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 transition-colors duration-300">
            
            {/* SIDEBAR - Modern Glass Design */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-r border-gray-200/50 dark:border-gray-700/50 transform transition-all duration-300 ease-out shadow-2xl ${
                showingSidebar ? 'translate-x-0' : '-translate-x-full'
            } lg:translate-x-0`}>

                {/* Logo Header - Gradient Background */}
                <div className="relative h-20 px-6 flex items-center border-b border-gray-200/50 dark:border-gray-700/50 bg-gradient-to-r from-gray-800 to-gray-600 dark:from-gray-900 dark:to-gray-700">
                    <Link href="/" className="flex items-center gap-3 group">
                        {/* Logo Image */}
                        <div className="relative w-10 h-10 flex-shrink-0 transform transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
                            <img 
                                src="/img/logo.png" 
                                alt="Ningrat Net" 
                                className="w-full h-full object-contain drop-shadow-lg"
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23ffffff'/%3E%3Ctext x='50' y='55' font-size='48' text-anchor='middle' fill='%234F46E5' font-weight='bold'%3EN%3C/text%3E%3C/svg%3E";
                                }}
                            />
                        </div>
                        {/* Brand Name */}
                        <div className="flex flex-col">
                            <span className="text-xl font-bold text-white tracking-tight">Ningrat Net</span>
                            <span className="text-xs text-white/80 font-medium">HR Management</span>
                        </div>
                    </Link>

                    {/* Close Button for Mobile */}
                    <button
                        onClick={() => setShowingSidebar(false)}
                        className="absolute top-1/2 -translate-y-1/2 right-4 lg:hidden p-2 rounded-lg bg-white/20 hover:bg-white/30 transition-colors"
                    >
                        <IconClose className="w-5 h-5 text-white" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="px-4 py-6 space-y-1 overflow-y-auto h-[calc(100vh-12rem)] custom-scrollbar">

                    {/* DASHBOARD */}
                    <SidebarLink
                        href={route('dashboard')}
                        active={route().current('dashboard')}
                        icon={<IconHome />}
                    >
                        Dashboard
                    </SidebarLink>

                    {/* MASTER DATA SECTION */}
                    <SidebarSection title="Master Data" />

                    <SidebarLink
                        href={route('shifts.index')}
                        active={route().current('shifts.*')}
                        icon={<IconClock />}
                    >
                        Master Shift
                    </SidebarLink>

                    <SidebarLink
                        href={route('employees.index')}
                        active={route().current('employees.*')}
                        icon={<IconUsers />}
                    >
                        Master Karyawan
                    </SidebarLink>

                    {/* ABSENSI & LAPORAN SECTION */}
                    <SidebarSection title="Absensi & Laporan" />

                    <SidebarLink
                        href={route('attendance.daily')}
                        active={route().current('attendance.daily')}
                        icon={<IconCalendar />}
                    >
                        Absensi Harian
                    </SidebarLink>

                    <SidebarLink
                        href={route('reports.monthly')}
                        active={route().current('reports.monthly')}
                        icon={<IconDocument />}
                    >
                        Rekap Bulanan
                    </SidebarLink>

                    {/* PENGGAJIAN */}
                    <SidebarLink
                        href={route('payroll.index')}
                        active={route().current('payroll.*')}
                        icon={<IconCash />}
                    >
                        Penggajian
                    </SidebarLink>

                    {/* KONFIGURASI SECTION */}
                    <SidebarSection title="Konfigurasi" />

                    <SidebarLink
                        href={route('penalties.index')}
                        active={route().current('penalties.*')}
                        icon={<IconMoney />}
                    >
                        Denda & Penalti
                    </SidebarLink>

                    <SidebarLink
                        href={route('roles.index')}
                        active={route().current('roles.*')}
                        icon={<IconLock />}
                    >
                        Role & Permission
                    </SidebarLink>
                </nav>

                {/* User Info - Modern Card */}
                <div className="absolute bottom-0 w-full border-t border-gray-200/50 dark:border-gray-700/50 p-4 bg-gradient-to-t from-gray-50/80 to-transparent dark:from-gray-800/50 backdrop-blur-sm">
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-gray-800 shadow-lg border border-gray-100 dark:border-gray-700 hover:shadow-xl transition-all duration-300 group">
                        <div className="relative">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-500 flex items-center justify-center text-white text-sm font-bold shadow-lg group-hover:scale-110 transition-transform duration-300">
                                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                            </div>
                            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full"></div>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{user?.name}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate flex items-center gap-1">
                                <span className="w-1.5 h-1.5 bg-gray-500 rounded-full"></span>
                                Administrator
                            </p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* MOBILE OVERLAY */}
            {showingSidebar && (
                <div
                    className="fixed inset-0 z-40 bg-gray-900/60 backdrop-blur-sm lg:hidden transition-opacity duration-300"
                    onClick={() => setShowingSidebar(false)}
                ></div>
            )}

            {/* MAIN CONTENT AREA */}
            <div className="lg:ml-72 flex flex-col min-h-screen">

                {/* Header - Glass Morphism */}
                <header className={`sticky top-0 z-30 bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl border-b transition-all duration-300 ${
                    isScrolled 
                        ? 'border-gray-200 dark:border-gray-700 shadow-lg shadow-gray-200/50 dark:shadow-gray-900/50' 
                        : 'border-transparent'
                }`}>
                    <div className="h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8">

                        {/* Left Side - Mobile Menu & Title */}
                        <div className="flex items-center gap-4">
                            {/* Mobile Menu Button */}
                            <button
                                onClick={() => setShowingSidebar(!showingSidebar)}
                                className="p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white lg:hidden rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200 active:scale-95"
                            >
                                <IconMenu className="h-6 w-6" />
                            </button>

                            {/* Page Title - Enhanced */}
                            <h1 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-500 dark:from-gray-200 dark:to-gray-400 hidden sm:block">
                                {header || 'Dashboard'}
                            </h1>
                        </div>

                        {/* Right Actions */}
                        <div className="flex items-center gap-2">

                            {/* Theme Switcher - Modern Toggle */}
                            <button
                                onClick={toggleTheme}
                                className="relative p-2.5 rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 hover:shadow-lg transition-all duration-300 group overflow-hidden active:scale-95"
                                aria-label="Toggle Theme"
                            >
                                {/* Animated Background */}
                                <div className="absolute inset-0 bg-gradient-to-br from-gray-500 to-gray-700 opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                                
                                {/* Icons with Animation */}
                                <div className="relative w-5 h-5">
                                    <div className={`absolute inset-0 transition-all duration-500 ${darkMode ? 'opacity-0 rotate-180 scale-0' : 'opacity-100 rotate-0 scale-100'}`}>
                                        <IconSun className="h-5 w-5 text-amber-500" />
                                    </div>
                                    <div className={`absolute inset-0 transition-all duration-500 ${darkMode ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-180 scale-0'}`}>
                                        <IconMoon className="h-5 w-5 text-slate-400" />
                                    </div>
                                </div>
                            </button>

                            {/* Notification Button - Optional */}
                            <button className="relative p-2.5 rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 hover:shadow-lg transition-all duration-300 group active:scale-95 hidden sm:block">
                                <IconBell className="h-5 w-5 text-gray-600 dark:text-gray-300 group-hover:text-gray-800 dark:group-hover:text-gray-100 transition-colors" />
                                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                            </button>

                            {/* User Dropdown - Enhanced */}
                            <Dropdown>
                                <Dropdown.Trigger>
                                    <button className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 hover:shadow-lg transition-all duration-300 group active:scale-95">
                                        <div className="relative">
                                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-700 to-gray-500 flex items-center justify-center text-white text-xs font-bold group-hover:scale-110 transition-transform duration-300">
                                                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                                            </div>
                                            <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full"></div>
                                        </div>
                                        <span className="hidden md:block text-sm font-semibold text-gray-700 dark:text-gray-200 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
                                            {user?.name}
                                        </span>
                                        <IconChevronDown className="w-4 h-4 text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-all duration-300 group-hover:translate-y-0.5" />
                                    </button>
                                </Dropdown.Trigger>
                                <Dropdown.Content>
                                    <Dropdown.Link href={route('profile.edit')}>
                                        <div className="flex items-center gap-2">
                                            <IconUser className="w-4 h-4" />
                                            <span>Profile</span>
                                        </div>
                                    </Dropdown.Link>
                                    <Dropdown.Link href={route('logout')} method="post" as="button">
                                        <div className="flex items-center gap-2">
                                            <IconLogout className="w-4 h-4" />
                                            <span>Log Out</span>
                                        </div>
                                    </Dropdown.Link>
                                </Dropdown.Content>
                            </Dropdown>
                        </div>
                    </div>
                </header>

                {/* Main Content - Enhanced */}
                <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
                    <div className="max-w-7xl mx-auto">
                        {children}
                    </div>
                </main>

                {/* Footer - Optional */}
                <footer className="border-t border-gray-200/50 dark:border-gray-700/50 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm py-4 px-6">
                    <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <p className="flex items-center gap-2">
                            <span>© 2026</span>
                            <span className="font-semibold text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-500 dark:from-gray-200 dark:to-gray-400">Ningrat Net</span>
                            <span>- All rights reserved</span>
                        </p>
                      
                    </div>
                </footer>
            </div>

            {/* Custom Scrollbar Styles */}
            <style jsx global>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: rgba(156, 163, 175, 0.3);
                    border-radius: 3px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: rgba(156, 163, 175, 0.5);
                }
                .dark .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: rgba(75, 85, 99, 0.3);
                }
                .dark .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: rgba(75, 85, 99, 0.5);
                }
            `}</style>
        </div>
    );
}

// ============================================
// COMPONENTS
// ============================================

// Sidebar Section Component - Enhanced
function SidebarSection({ title }) {
    return (
        <div className="mt-6 mb-3 first:mt-2">
            <div className="flex items-center gap-2 px-3">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-gray-300 dark:via-gray-600 to-transparent"></div>
                <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    {title}
                </p>
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-gray-300 dark:via-gray-600 to-transparent"></div>
            </div>
        </div>
    );
}

// Sidebar Link Component - Enhanced with Modern Design
function SidebarLink({ href, active, children, icon }) {
    return (
        <Link
            href={href}
            className={`group relative flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-300 overflow-hidden ${
                active
                    ? 'bg-gradient-to-r from-gray-800 to-gray-600 text-white shadow-lg shadow-gray-500/30 dark:shadow-gray-700/40 scale-[1.02]'
                    : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800/50 hover:scale-[1.01] active:scale-[0.99]'
            }`}
        >
            {/* Active Indicator */}
            {active && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-full"></div>
            )}
            
            {/* Icon Container */}
            <span className={`w-5 h-5 flex-shrink-0 transition-transform duration-300 ${
                active ? 'scale-110' : 'group-hover:scale-110 group-hover:rotate-6'
            }`}>
                {icon}
            </span>
            
            {/* Label */}
            <span className="relative">
                {children}
                {/* Hover Underline Effect */}
                <span className={`absolute -bottom-0.5 left-0 w-0 h-0.5 bg-current transition-all duration-300 ${
                    !active && 'group-hover:w-full'
                }`}></span>
            </span>

            {/* Hover Background Gradient */}
            {!active && (
                <div className="absolute inset-0 bg-gradient-to-r from-gray-500/0 via-gray-400/0 to-gray-500/0 group-hover:from-gray-500/10 group-hover:via-gray-400/10 group-hover:to-gray-500/10 dark:group-hover:from-gray-500/5 dark:group-hover:via-gray-400/5 dark:group-hover:to-gray-500/5 transition-all duration-500 rounded-xl -z-10"></div>
            )}
        </Link>
    );
}

// ============================================
// ICON COMPONENTS - Enhanced
// ============================================

const IconHome = ({ className = "w-full h-full" }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
    </svg>
);

const IconUsers = ({ className = "w-full h-full" }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
    </svg>
);

const IconClock = ({ className = "w-full h-full" }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const IconCalendar = ({ className = "w-full h-full" }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
    </svg>
);

const IconDocument = ({ className = "w-full h-full" }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
    </svg>
);

const IconCash = ({ className = "w-full h-full" }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" />
    </svg>
);

const IconMoney = ({ className = "w-full h-full" }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const IconLock = ({ className = "w-full h-full" }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
    </svg>
);

const IconSun = ({ className = "w-5 h-5" }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
    </svg>
);

const IconMoon = ({ className = "w-5 h-5" }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
    </svg>
);

const IconMenu = ({ className = "w-6 h-6" }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
    </svg>
);

const IconChevronDown = ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
    </svg>
);

const IconClose = ({ className = "w-5 h-5" }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const IconBell = ({ className = "w-5 h-5" }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
    </svg>
);

const IconUser = ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
    </svg>
);

const IconLogout = ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
    </svg>
);

const IconHeart = ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
    </svg>
);