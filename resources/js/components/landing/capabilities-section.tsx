import { Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    BookMarked,
    BookUp,
    ClipboardList,
    RotateCcw,
    Search,
} from 'lucide-react';
import { dashboard, login } from '@/routes';
import { SERVICE_FEATURES, type ServiceFeature } from './landing-data';

function ServiceIcon({ icon }: { icon: ServiceFeature['icon'] }) {
    switch (icon) {
        case 'search':
            return (
                <Search className="size-5 text-[#25539E] dark:text-sky-300" />
            );
        case 'bookUp':
            return (
                <BookUp className="size-5 text-[#25539E] dark:text-sky-300" />
            );
        case 'rotateCcw':
            return (
                <RotateCcw className="size-5 text-[#25539E] dark:text-sky-300" />
            );
        case 'clipboardList':
            return (
                <ClipboardList className="size-5 text-[#25539E] dark:text-sky-300" />
            );
    }
}

export function CapabilitiesSection() {
    const { auth } = usePage().props;
    const portalHref = auth.user ? dashboard() : login();
    const portalLabel = auth.user ? 'Buka Dashboard' : 'Mulai Akses Layanan';

    return (
        <section
            id="layanan"
            className="bg-white py-18 sm:py-24 dark:bg-[#091224]"
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Asymmetric Bento Grid: Navy Feature Anchor + 2x2 Service Cards */}
                <div className="grid gap-6 lg:grid-cols-12">
                    {/* Left Featured Navy Bento Card */}
                    <div className="relative flex flex-col justify-between overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0F2143] via-[#173468] to-[#2654A0] p-8 text-white shadow-xl lg:col-span-5 lg:p-10">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-20 -right-20 size-64 rounded-full border border-white/10 bg-sky-400/10 blur-2xl"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -bottom-16 -left-16 size-52 rounded-full border border-dashed border-sky-200/20"
                        />

                        <div className="relative">
                            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-sky-100 uppercase backdrop-blur-xs">
                                <BookMarked className="size-3.5 text-[#F4C453]" />
                                Layanan SIPus
                            </span>

                            <h2 className="mt-5 text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
                                Semua Kebutuhan Pustaka dalam{' '}
                                <span className="font-[var(--font-display-serif)] text-sky-300 italic">
                                    Satu Portal
                                </span>
                            </h2>

                            <p className="mt-4 text-sm leading-relaxed text-sky-100/85 sm:text-base">
                                Dirancang untuk memudahkan siswa menelusuri
                                koleksi buku sekaligus membantu petugas
                                mengelola sirkulasi peminjaman, pengembalian,
                                dan rekapitulasi secara rapi.
                            </p>
                        </div>

                        <div className="relative mt-10 pt-6">
                            <div className="mb-6 grid grid-cols-2 gap-3 rounded-2xl border border-white/12 bg-white/8 p-4 backdrop-blur-xs">
                                <div>
                                    <p className="text-xs text-sky-200">
                                        Cakupan Unit
                                    </p>
                                    <p className="mt-0.5 text-base font-bold text-white">
                                        TK • SD • SMP • SMA
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-sky-200">
                                        Fokus Layanan
                                    </p>
                                    <p className="mt-0.5 text-base font-bold text-[#F4C453]">
                                        Katalog & Sirkulasi
                                    </p>
                                </div>
                            </div>

                            <Link
                                href={portalHref}
                                className="inline-flex items-center gap-2 rounded-full bg-white px-5.5 py-3 text-sm font-semibold text-[#14274E] shadow-md transition-all hover:-translate-y-0.5 hover:bg-[#EEF4FC] focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
                            >
                                <span>{portalLabel}</span>
                                <ArrowRight className="size-4" />
                            </Link>
                        </div>
                    </div>

                    {/* Right 2x2 Bento Service Grid */}
                    <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
                        {SERVICE_FEATURES.map((feature, index) => (
                            <article
                                key={feature.id}
                                className="group flex flex-col justify-between rounded-3xl border border-slate-200/85 bg-[#FAFBFD] p-6 transition-all hover:-translate-y-0.5 hover:border-[#4A89D8]/50 hover:bg-white hover:shadow-lg sm:p-7 dark:border-slate-800 dark:bg-[#0F1B33]/85 dark:hover:border-sky-700/60 dark:hover:bg-[#101F3A]"
                            >
                                <div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex size-12 items-center justify-center rounded-2xl border border-[#DCE7F7] bg-white shadow-2xs transition-colors group-hover:border-[#25539E]/30 group-hover:bg-[#EEF4FC] dark:border-slate-700 dark:bg-slate-900 dark:group-hover:bg-sky-950/60">
                                            <ServiceIcon icon={feature.icon} />
                                        </div>
                                        <span className="font-mono text-xs font-bold text-slate-300 transition-colors group-hover:text-[#25539E] dark:text-slate-700 dark:group-hover:text-sky-400">
                                            0{index + 1}
                                        </span>
                                    </div>

                                    <h3 className="mt-6 text-lg font-bold tracking-tight text-[#0F2143] dark:text-white">
                                        {feature.title}
                                    </h3>

                                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                                        {feature.description}
                                    </p>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
