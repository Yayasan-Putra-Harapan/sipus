import { Compass } from 'lucide-react';
import { START_STEPS } from './landing-data';

export function WorkflowSection() {
    return (
        <section
            id="cara-mulai"
            className="border-t border-slate-200/70 bg-[#F4F8FD] py-18 sm:py-24 dark:border-slate-800/80 dark:bg-[#0C162B]"
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-2xl text-center">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#D4E3F8] bg-white px-3.5 py-1 text-xs font-semibold tracking-wide text-[#25539E] uppercase shadow-2xs dark:border-sky-800/60 dark:bg-slate-900 dark:text-sky-300">
                        <Compass className="size-3.5" />
                        Cara Mulai
                    </span>
                    <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#0F2143] sm:text-4xl dark:text-white">
                        Tiga Langkah Mudah Menggunakan{' '}
                        <span className="font-[var(--font-display-serif)] text-[#25539E] italic dark:text-sky-300">
                            SIPus
                        </span>
                    </h2>
                    <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                        Dirancang sederhana agar siswa, guru, dan pengelola
                        perpustakaan dapat langsung memanfaatkan layanan dengan
                        nyaman.
                    </p>
                </div>

                <div className="mt-12 grid gap-6 md:grid-cols-3">
                    {START_STEPS.map((step) => (
                        <div
                            key={step.number}
                            className="group relative overflow-hidden rounded-3xl border border-slate-200/85 bg-white p-7 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#4A89D8]/50 hover:shadow-lg dark:border-slate-800 dark:bg-[#0F1B33]"
                        >
                            {/* Top subtle accent bar */}
                            <div
                                aria-hidden="true"
                                className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#14274E] via-[#25539E] to-[#4A89D8] opacity-80 transition-opacity group-hover:opacity-100"
                            />

                            {/* Oversized editorial step number */}
                            <span
                                aria-hidden="true"
                                className="pointer-events-none absolute top-4 right-6 font-mono text-5xl font-bold tracking-tighter text-slate-100 select-none dark:text-slate-800/70"
                            >
                                {step.number}
                            </span>

                            <span className="relative inline-flex size-11 items-center justify-center rounded-2xl bg-[#14274E] font-mono text-sm font-bold text-white shadow-sm dark:bg-[#2E62B4]">
                                {step.number}
                            </span>

                            <h3 className="relative mt-6 text-lg font-bold tracking-tight text-[#0F2143] dark:text-white">
                                {step.title}
                            </h3>

                            <p className="relative mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                                {step.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
