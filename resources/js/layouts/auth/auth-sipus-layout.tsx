import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    Bookmark,
    BookOpen,
    GraduationCap,
    Library,
    Moon,
    Sun,
} from 'lucide-react';
import { FOUNDATION_INFO } from '@/components/landing/landing-data';
import { useAppearance } from '@/hooks/use-appearance';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSipusLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { resolvedAppearance, updateAppearance } = useAppearance();

    const toggleTheme = () => {
        updateAppearance(resolvedAppearance === 'dark' ? 'light' : 'dark');
    };

    return (
        <div className="relative flex min-h-svh flex-col items-center justify-center bg-gradient-to-br from-[#EEF4FC] via-[#F7FAFE] to-[#E5EEFA] p-3 sm:p-5 lg:h-svh lg:overflow-hidden dark:from-[#070E1D] dark:via-[#0B152A] dark:to-[#0F1E3A]">
            {/* Ambient background glow */}
            <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(74,137,216,0.14),transparent_45%),radial-gradient(circle_at_80%_80%,rgba(20,39,78,0.08),transparent_45%)]"
            />

            <div className="relative w-full max-w-[900px] overflow-hidden rounded-3xl border border-[#D8E5F8] bg-white shadow-2xl shadow-[#14274E]/10 lg:grid lg:max-h-[calc(100svh-2.5rem)] lg:grid-cols-12 dark:border-slate-800 dark:bg-[#0F1B33] dark:shadow-black/50">
                {/* Left Navy Brand Panel */}
                <div className="relative hidden flex-col items-center justify-between overflow-hidden bg-gradient-to-br from-[#0F2143] via-[#173468] to-[#234E96] p-7 text-center text-white lg:col-span-5 lg:flex">
                    {/* Concentric orbital rings */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-1/2 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-1/2 size-48 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-sky-200/20"
                    />

                    <div className="relative w-full text-left">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-sky-100 uppercase backdrop-blur-xs">
                            <Library className="size-3.5 text-[#F4C453]" />
                            {FOUNDATION_INFO.systemName}
                        </span>
                    </div>

                    {/* Central Emblem with Floating Library Icons */}
                    <div className="relative my-4 flex flex-col items-center">
                        <div className="relative flex size-36 items-center justify-center">
                            {/* Floating mini icon badges */}
                            <span className="animate-sipus-float absolute -top-1 left-2 flex size-8 items-center justify-center rounded-xl border border-white/15 bg-white/12 text-sky-100 backdrop-blur-xs">
                                <BookOpen className="size-3.5" />
                            </span>
                            <span className="animate-sipus-float-delayed absolute top-5 -right-1 flex size-8 items-center justify-center rounded-xl border border-white/15 bg-white/12 text-[#F4C453] backdrop-blur-xs">
                                <Bookmark className="size-3.5" />
                            </span>
                            <span className="animate-sipus-float-delayed absolute bottom-1 -left-1 flex size-8 items-center justify-center rounded-xl border border-white/15 bg-white/12 text-sky-100 backdrop-blur-xs">
                                <GraduationCap className="size-3.5" />
                            </span>

                            {/* Emblem Frame */}
                            <div className="flex size-24 items-center justify-center rounded-2xl border border-white/20 bg-white/95 p-2.5 shadow-xl">
                                <img
                                    src="/Asset/logoyayasan.png"
                                    alt={`Logo ${FOUNDATION_INFO.foundationName}`}
                                    className="size-full object-contain"
                                />
                            </div>
                        </div>

                        <p className="mt-2.5 text-[10px] font-semibold tracking-[0.2em] text-sky-200/90 uppercase">
                            Lembaga Pengembangan Anak
                        </p>
                        <h2 className="mt-1 text-lg font-bold tracking-tight text-white">
                            {FOUNDATION_INFO.foundationName}
                        </h2>
                        <div className="mt-2.5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-sky-100">
                            <span className="size-1.5 rounded-full bg-[#F4C453]" />
                            <span>{FOUNDATION_INFO.systemFullName}</span>
                        </div>
                    </div>

                    <p className="relative max-w-xs text-xs leading-relaxed text-sky-100/80">
                        Layanan katalog buku, peminjaman, dan pengembalian
                        perpustakaan untuk jenjang TK, SD, SMP, dan SMA.
                    </p>
                </div>

                {/* Right Form Panel */}
                <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
                    {/* Top Navigation & Theme Toggle */}
                    <div className="flex items-center justify-between gap-4">
                        <Link
                            href={home()}
                            className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-slate-500 transition-colors hover:text-[#14274E] dark:text-slate-400 dark:hover:text-white"
                        >
                            <ArrowLeft className="size-3.5" />
                            <span>Kembali ke Beranda</span>
                        </Link>

                        <button
                            type="button"
                            onClick={toggleTheme}
                            aria-label={
                                resolvedAppearance === 'dark'
                                    ? 'Aktifkan mode terang'
                                    : 'Aktifkan mode gelap'
                            }
                            className="inline-flex size-8.5 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-[#EEF4FC] hover:text-[#14274E] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                        >
                            {resolvedAppearance === 'dark' ? (
                                <Sun className="size-4" />
                            ) : (
                                <Moon className="size-4" />
                            )}
                        </button>
                    </div>

                    {/* Main Form Body */}
                    <div className="mx-auto my-5 w-full max-w-sm">
                        {/* Mobile Brand Header */}
                        <div className="mb-4 flex items-center gap-3 lg:hidden">
                            <img
                                src="/Asset/logoyayasan.png"
                                alt={`Logo ${FOUNDATION_INFO.foundationName}`}
                                className="size-10 shrink-0 object-contain"
                            />
                            <div>
                                <p className="text-sm font-bold text-[#0F2143] dark:text-white">
                                    {FOUNDATION_INFO.systemName}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    {FOUNDATION_INFO.foundationName}
                                </p>
                            </div>
                        </div>

                        <div className="mb-5">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF4FC] px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#25539E] uppercase dark:bg-sky-950/70 dark:text-sky-300">
                                <span className="size-1.5 rounded-full bg-[#25539E] dark:bg-sky-400" />
                                Portal Masuk
                            </span>
                            <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-[#0F2143] dark:text-white">
                                {title}
                            </h1>
                            <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                                {description}
                            </p>
                        </div>

                        {children}
                    </div>

                    {/* Footer Attribution */}
                    <p className="text-center text-xs text-slate-400 dark:text-slate-500">
                        {FOUNDATION_INFO.systemName} —{' '}
                        {FOUNDATION_INFO.foundationName} •{' '}
                        {FOUNDATION_INFO.location}
                    </p>
                </div>
            </div>
        </div>
    );
}
