import { Head } from '@inertiajs/react';
import { CapabilitiesSection } from '@/components/landing/capabilities-section';
import { HeroSection } from '@/components/landing/hero-section';
import { JenjangSection } from '@/components/landing/jenjang-section';
import { LandingFooter } from '@/components/landing/landing-footer';
import { LandingNavbar } from '@/components/landing/landing-navbar';
import { WorkflowSection } from '@/components/landing/workflow-section';

export default function Welcome() {
    return (
        <>
            <Head title="SIPus — Sistem Informasi Perpustakaan Yayasan Putra Harapan">
                <meta
                    name="description"
                    content="Sistem Informasi Perpustakaan (SIPus) Yayasan Putra Harapan untuk layanan katalog buku, peminjaman, pengembalian, dan rekapitulasi perpustakaan jenjang TK, SD, SMP, dan SMA."
                />
            </Head>

            <div className="min-h-screen bg-white text-[#0F2143] antialiased selection:bg-[#25539E] selection:text-white dark:bg-[#091224] dark:text-slate-100">
                <LandingNavbar />

                <main>
                    <HeroSection />
                    <JenjangSection />
                    <CapabilitiesSection />
                    <WorkflowSection />
                </main>

                <LandingFooter />
            </div>
        </>
    );
}
