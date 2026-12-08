import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, Menu, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { useAppearance } from '@/hooks/use-appearance';
import { dashboard, home, login } from '@/routes';
import { NAV_ITEMS } from './landing-data';
import { SipusBrand } from './sipus-logo';

export function LandingNavbar() {
    const { auth } = usePage().props;
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const toggleTheme = () => {
        updateAppearance(resolvedAppearance === 'dark' ? 'light' : 'dark');
    };

    const portalHref = auth.user ? dashboard() : login();
    const portalLabel = auth.user ? 'Dashboard' : 'Masuk Portal';

    return (
        <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/85 backdrop-blur-lg transition-colors dark:border-slate-800/80 dark:bg-[#091224]/85">
            <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                <Link
                    href={home()}
                    className="rounded-xl focus-visible:ring-2 focus-visible:ring-[#25539E] focus-visible:outline-none"
                >
                    <SipusBrand />
                </Link>

                {/* Desktop Pill Navigation */}
                <nav
                    aria-label="Navigasi utama"
                    className="hidden items-center gap-1 rounded-full border border-slate-200/80 bg-[#F7FAFE]/90 p-1 shadow-2xs md:flex dark:border-slate-800 dark:bg-slate-900/80"
                >
                    {NAV_ITEMS.map((item) => (
                        <a
                            key={item.href}
                            href={item.href}
                            className="rounded-full px-4 py-1.5 text-sm font-medium text-slate-600 transition-all hover:bg-white hover:text-[#14274E] hover:shadow-2xs dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                        >
                            {item.label}
                        </a>
                    ))}
                </nav>

                {/* Actions */}
                <div className="flex items-center gap-2.5">
                    <button
                        type="button"
                        onClick={toggleTheme}
                        aria-label={
                            resolvedAppearance === 'dark'
                                ? 'Aktifkan mode terang'
                                : 'Aktifkan mode gelap'
                        }
                        className="inline-flex size-9.5 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors hover:border-[#25539E]/30 hover:bg-[#EEF4FC] hover:text-[#14274E] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-sky-500/40 dark:hover:bg-slate-800 dark:hover:text-white"
                    >
                        {resolvedAppearance === 'dark' ? (
                            <Sun className="size-4" />
                        ) : (
                            <Moon className="size-4" />
                        )}
                    </button>

                    <Link
                        href={portalHref}
                        className="hidden items-center gap-2 rounded-full bg-[#14274E] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#1D386E] hover:shadow-md focus-visible:ring-2 focus-visible:ring-[#4A89D8] focus-visible:outline-none sm:inline-flex dark:bg-[#2E62B4] dark:hover:bg-[#3A75CF]"
                    >
                        <span>{portalLabel}</span>
                        <ArrowRight className="size-4" />
                    </Link>

                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen((prev) => !prev)}
                        aria-expanded={mobileMenuOpen}
                        aria-label="Buka menu navigasi"
                        className="inline-flex size-9.5 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 md:hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                        {mobileMenuOpen ? (
                            <X className="size-5" />
                        ) : (
                            <Menu className="size-5" />
                        )}
                    </button>
                </div>
            </div>

            {/* Mobile Navigation Drawer */}
            {mobileMenuOpen && (
                <div className="border-t border-slate-200/80 bg-white px-4 pt-3 pb-5 md:hidden dark:border-slate-800 dark:bg-[#091224]">
                    <nav className="flex flex-col gap-1">
                        {NAV_ITEMS.map((item) => (
                            <a
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-[#EEF4FC] hover:text-[#14274E] dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
                            >
                                {item.label}
                            </a>
                        ))}
                    </nav>
                    <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                        <Link
                            href={portalHref}
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#14274E] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1D386E] dark:bg-[#2E62B4] dark:hover:bg-[#3A75CF]"
                        >
                            <span>{portalLabel}</span>
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>
                </div>
            )}
        </header>
    );
}
