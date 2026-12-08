import { BookOpen, Clock, GraduationCap } from 'lucide-react';
import { useState } from 'react';
import { JENJANG_PROFILES, type JenjangKey } from './landing-data';

export function JenjangSection() {
    const [selectedKey, setSelectedKey] = useState<JenjangKey>('sd');

    const activeProfile =
        JENJANG_PROFILES.find((item) => item.key === selectedKey) ??
        JENJANG_PROFILES[0];

    return (
        <section
            id="jenjang"
            className="border-y border-slate-200/70 bg-[#F4F8FD] py-18 sm:py-24 dark:border-slate-800/80 dark:bg-[#0C162B]"
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Header + Inline Pill Selector */}
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                    <div className="max-w-xl">
                        <span className="inline-flex items-center gap-2 rounded-full border border-[#D4E3F8] bg-white px-3.5 py-1 text-xs font-semibold tracking-wide text-[#25539E] uppercase shadow-2xs dark:border-sky-800/60 dark:bg-slate-900 dark:text-sky-300">
                            <GraduationCap className="size-3.5" />
                            Layanan per Jenjang
                        </span>
                        <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#0F2143] sm:text-4xl dark:text-white">
                            Rak Koleksi untuk{' '}
                            <span className="font-[var(--font-display-serif)] text-[#25539E] italic dark:text-sky-300">
                                TK hingga SMA
                            </span>
                        </h2>
                    </div>

                    {/* Tactile Segmented Selector */}
                    <div
                        role="tablist"
                        aria-label="Pilih jenjang pendidikan"
                        className="inline-grid grid-cols-4 gap-1.5 rounded-2xl border border-[#D4E3F8] bg-white p-1.5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                    >
                        {JENJANG_PROFILES.map((item) => {
                            const isSelected = item.key === selectedKey;
                            return (
                                <button
                                    key={item.key}
                                    type="button"
                                    role="tab"
                                    aria-selected={isSelected}
                                    onClick={() => setSelectedKey(item.key)}
                                    className={`rounded-xl px-4 py-2 text-xs font-bold tracking-wide transition-all sm:px-5 sm:text-sm ${
                                        isSelected
                                            ? 'bg-[#14274E] text-white shadow-sm dark:bg-[#2E62B4]'
                                            : 'text-slate-600 hover:bg-[#EEF4FC] hover:text-[#14274E] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                                    }`}
                                >
                                    {item.shortName}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Editorial Split Showcase Stage */}
                <div className="mt-10 overflow-hidden rounded-[2rem] border border-[#DCE7F7] bg-white shadow-xl shadow-[#14274E]/5 dark:border-slate-800 dark:bg-[#0F1B33]">
                    <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:gap-12">
                        {/* Left Info */}
                        <div className="lg:col-span-6">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${activeProfile.badgeClass}`}
                                >
                                    <span
                                        className={`size-1.5 rounded-full ${activeProfile.dotColorClass}`}
                                    />
                                    Jenjang {activeProfile.shortName}
                                </span>
                                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                    {activeProfile.fullName}
                                </span>
                            </div>

                            <h3 className="mt-4 text-2xl font-bold tracking-tight text-[#0F2143] sm:text-3xl dark:text-white">
                                {activeProfile.focus}
                            </h3>

                            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                                {activeProfile.description}
                            </p>

                            <div className="mt-6 flex flex-wrap gap-3">
                                <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-[#F8FAFE] px-3.5 py-2.5 text-xs font-semibold text-[#14274E] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                                    <Clock className="size-4 text-[#25539E] dark:text-sky-300" />
                                    <span>
                                        Masa Pinjam: {activeProfile.loanWindow}
                                    </span>
                                </div>
                                <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-[#F8FAFE] px-3.5 py-2.5 text-xs font-semibold text-[#14274E] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                                    <BookOpen className="size-4 text-[#25539E] dark:text-sky-300" />
                                    <span>{activeProfile.serviceNote}</span>
                                </div>
                            </div>
                        </div>

                        {/* Right Visual: Stylized Bookshelf / Book-Spine Cards */}
                        <div className="lg:col-span-6">
                            <div className="rounded-3xl border border-[#DCE7F7] bg-gradient-to-b from-[#F4F8FD] to-[#EBF2FC] p-5 sm:p-7 dark:border-slate-800 dark:from-[#0B162C] dark:to-[#091224]">
                                <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                                    <span>
                                        Contoh Koleksi Rak{' '}
                                        {activeProfile.shortName}
                                    </span>
                                    <span className="text-[#25539E] dark:text-sky-300">
                                        {activeProfile.fullName}
                                    </span>
                                </div>

                                {/* 3 Tactile Book Covers on a Wooden/Architectural Shelf */}
                                <div className="mt-5 grid grid-cols-3 gap-3 sm:gap-4">
                                    {activeProfile.shelfBooks.map(
                                        (book, idx) => (
                                            <div
                                                key={book.title}
                                                className={`group relative flex aspect-[3/4] flex-col justify-between overflow-hidden rounded-xl bg-gradient-to-br ${book.spineColor} p-3 text-white shadow-lg transition-all duration-300 hover:-translate-y-2 hover:shadow-xl sm:p-4 ${
                                                    idx === 1
                                                        ? '-translate-y-1.5'
                                                        : ''
                                                }`}
                                            >
                                                {/* Book spine crease on left */}
                                                <div
                                                    aria-hidden="true"
                                                    className="pointer-events-none absolute inset-y-0 left-0 w-2 bg-black/20"
                                                />
                                                <div className="relative pl-1.5">
                                                    <span
                                                        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold text-[#0F2143] ${book.accentColor}`}
                                                    >
                                                        {book.category}
                                                    </span>
                                                </div>
                                                <div className="relative pl-1.5">
                                                    <p className="text-xs leading-snug font-bold text-white sm:text-sm">
                                                        {book.title}
                                                    </p>
                                                    <div className="mt-2 h-0.5 w-8 rounded-full bg-white/45 transition-all group-hover:w-12" />
                                                </div>
                                            </div>
                                        ),
                                    )}
                                </div>

                                {/* Shelf ledge bar */}
                                <div className="mt-3 h-2.5 rounded-full bg-gradient-to-r from-[#C8D8EE] via-[#D8E5F8] to-[#C8D8EE] shadow-inner dark:from-slate-800 dark:via-slate-700 dark:to-slate-800" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
