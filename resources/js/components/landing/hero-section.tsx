import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, BookOpen, GraduationCap, ShieldCheck } from 'lucide-react';
import { dashboard, login } from '@/routes';
import { FOUNDATION_INFO, HERO_HIGHLIGHTS } from './landing-data';

function HighlightIcon({
    icon,
}: {
    icon: 'graduationCap' | 'bookOpen' | 'shieldCheck';
}) {
    switch (icon) {
        case 'graduationCap':
            return (
                <GraduationCap className="size-5 text-[#14274E] dark:text-sky-300" />
            );
        case 'bookOpen':
            return (
                <BookOpen className="size-5 text-[#14274E] dark:text-sky-300" />
            );
        case 'shieldCheck':
            return (
                <ShieldCheck className="size-5 text-[#14274E] dark:text-sky-300" />
            );
    }
}

export function HeroSection() {
    const { auth } = usePage().props;
    const portalHref = auth.user ? dashboard() : login();
    const portalLabel = auth.user ? 'Buka Dashboard' : 'Masuk ke SIPus';

    return (
        <section
            id="tentang"
            className="relative flex min-h-[calc(100svh-4.5rem)] items-center overflow-hidden bg-white dark:bg-[#091224]"
        >
            {/* Right-aligned full-bleed library photograph fading smoothly into left content area */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 hidden w-full lg:block lg:w-[62%]"
            >
                <img
                    src="/Asset/perpustakaan.jpeg"
                    alt=""
                    className="h-full w-full object-cover object-center opacity-85 dark:opacity-45"
                />
                {/* Soft horizontal fade into solid white/dark background */}
                <div className="absolute inset-0 bg-gradient-to-r from-white via-white/88 via-35% to-white/15 dark:from-[#091224] dark:via-[#091224]/90 dark:to-[#091224]/25" />
                {/* Subtle bottom edge blend */}
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent dark:from-[#091224]" />
            </div>

            <div className="relative mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
                <div className="max-w-xl lg:max-w-2xl">
                    <h1 className="text-4xl leading-[1.12] font-bold tracking-tight text-[#0F2143] sm:text-5xl lg:text-[3.4rem] dark:text-white">
                        Layanan Pustaka Sekolah,
                        <span className="mt-1 block">Dalam Satu Portal</span>
                    </h1>

                    <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-[17px] dark:text-slate-300">
                        Cari informasi katalog buku, ajukan peminjaman, dan
                        pantau status pengembalian koleksi perpustakaan{' '}
                        {FOUNDATION_INFO.foundationName} dari jenjang TK sampai
                        SMA.
                    </p>

                    {/* Primary CTA */}
                    <div className="mt-8 flex flex-wrap items-center gap-3.5">
                        <a
                            href="#cara-mulai"
                            className="inline-flex items-center gap-2 rounded-xl bg-[#14274E] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#1D386E] hover:shadow-md focus-visible:ring-2 focus-visible:ring-[#4A89D8] focus-visible:outline-none dark:bg-[#2E62B4] dark:hover:bg-[#3A75CF]"
                        >
                            <span>Lihat cara mulai</span>
                            <ArrowRight className="size-4" />
                        </a>

                        <Link
                            href={portalHref}
                            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/90 px-5.5 py-3.5 text-sm font-semibold text-[#14274E] backdrop-blur-xs transition-all hover:border-[#25539E]/40 hover:bg-[#F3F7FD] focus-visible:ring-2 focus-visible:ring-[#25539E] focus-visible:outline-none dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:hover:border-sky-500/50 dark:hover:bg-slate-800"
                        >
                            <span>{portalLabel}</span>
                        </Link>
                    </div>

                    {/* 3 Clean Trust Highlights */}
                    <div className="mt-12 grid max-w-xl grid-cols-1 gap-6 sm:grid-cols-3">
                        {HERO_HIGHLIGHTS.map((item) => (
                            <div key={item.title} className="space-y-1.5">
                                <HighlightIcon icon={item.icon} />
                                <p className="pt-1 text-sm font-bold text-[#0F2143] dark:text-white">
                                    {item.title}
                                </p>
                                <p className="text-xs leading-snug text-slate-500 dark:text-slate-400">
                                    {item.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Mobile & Tablet Library Image */}
                <div className="mt-10 overflow-hidden rounded-2xl border border-slate-200/80 shadow-md lg:hidden dark:border-slate-800">
                    <img
                        src="/Asset/perpustakaan.jpeg"
                        alt="Suasana ruang perpustakaan dan koleksi buku Yayasan Putra Harapan"
                        className="aspect-[16/9] w-full object-cover object-center"
                    />
                </div>
            </div>
        </section>
    );
}
