import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { dashboard, login } from '@/routes';
import { FOUNDATION_INFO, JENJANG_PROFILES, NAV_ITEMS } from './landing-data';
import { SipusBrand } from './sipus-logo';

export function LandingFooter() {
    const { auth } = usePage().props;
    const portalHref = auth.user ? dashboard() : login();
    const portalLabel = auth.user ? 'Buka Dashboard' : 'Masuk ke SIPus';
    const currentYear = new Date().getFullYear();

    return (
        <footer className="border-t border-slate-200/80 bg-white dark:border-slate-800 dark:bg-[#08101F]">
            {/* Pre-Footer Callout Banner */}
            <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-[#102347] via-[#1B3A70] to-[#2756A3] px-6 py-10 text-white shadow-xl sm:px-10 sm:py-11 lg:flex lg:items-center lg:justify-between lg:gap-8">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-20 -right-12 size-64 rounded-full bg-white/10 blur-2xl"
                    />
                    <div className="relative max-w-2xl">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-sky-100">
                            <BookOpen className="size-3.5 text-[#F4C453]" />
                            Portal Layanan Perpustakaan
                        </span>
                        <h2 className="mt-3.5 text-2xl font-bold tracking-tight sm:text-3xl">
                            Siap Menjelajahi Koleksi Buku Sekolah?
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-sky-100/85 sm:text-base">
                            Masuk ke SIPus untuk mencari buku, mengajukan
                            peminjaman, dan memantau riwayat baca dari jenjang
                            TK hingga SMA.
                        </p>
                    </div>
                    <div className="relative mt-6 shrink-0 lg:mt-0">
                        <Link
                            href={portalHref}
                            className="inline-flex items-center gap-2 rounded-full bg-white px-6.5 py-3.5 text-sm font-semibold text-[#14274E] shadow-md transition-all hover:-translate-y-0.5 hover:bg-[#EEF4FC] focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
                        >
                            <span>{portalLabel}</span>
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>
                </div>
            </div>

            {/* Footer Grid */}
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="grid gap-10 md:grid-cols-12">
                    <div className="md:col-span-6">
                        <SipusBrand />
                        <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                            {FOUNDATION_INFO.systemFullName} (
                            {FOUNDATION_INFO.systemName}) melayani pengelolaan
                            katalog buku, peminjaman, dan pengembalian untuk
                            siswa dan guru di {FOUNDATION_INFO.foundationName}.
                        </p>
                    </div>

                    <div className="md:col-span-3">
                        <h3 className="text-xs font-bold tracking-wider text-[#0F2143] uppercase dark:text-white">
                            Navigasi
                        </h3>
                        <ul className="mt-4 space-y-2.5">
                            {NAV_ITEMS.map((item) => (
                                <li key={item.href}>
                                    <a
                                        href={item.href}
                                        className="text-sm text-slate-600 transition-colors hover:text-[#25539E] dark:text-slate-400 dark:hover:text-sky-300"
                                    >
                                        {item.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="md:col-span-3">
                        <h3 className="text-xs font-bold tracking-wider text-[#0F2143] uppercase dark:text-white">
                            Jenjang Layanan
                        </h3>
                        <ul className="mt-4 space-y-2.5">
                            {JENJANG_PROFILES.map((jenjang) => (
                                <li
                                    key={jenjang.key}
                                    className="text-sm text-slate-600 dark:text-slate-400"
                                >
                                    <span className="font-semibold text-[#14274E] dark:text-slate-200">
                                        {jenjang.shortName}
                                    </span>{' '}
                                    — {jenjang.fullName}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-400">
                    <p>
                        &copy; {currentYear} {FOUNDATION_INFO.foundationName}.{' '}
                        {FOUNDATION_INFO.systemName} —{' '}
                        {FOUNDATION_INFO.systemFullName}.
                    </p>
                    <p>{FOUNDATION_INFO.location}</p>
                </div>
            </div>
        </footer>
    );
}
