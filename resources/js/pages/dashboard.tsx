import { Head, Link, usePage } from '@inertiajs/react';
import { CheckCircle2, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { dashboard, logout } from '@/routes';

export default function Dashboard() {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Dashboard — SIPus" />
            <div className="flex flex-1 items-center justify-center p-6">
                <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-[#0F1B33]">
                    <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <CheckCircle2 className="size-6" />
                    </div>

                    <h1 className="mt-4 text-xl font-bold text-[#0F2143] dark:text-white">
                        Login Berhasil
                    </h1>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Halaman sementara untuk verifikasi autentikasi MDM.
                    </p>

                    <div className="mt-5 space-y-1.5 rounded-xl bg-slate-50 p-4 text-left text-sm dark:bg-slate-900/70">
                        <p>
                            <span className="text-slate-500">Nama:</span>{' '}
                            <strong className="text-[#0F2143] dark:text-white">
                                {auth.user.name}
                            </strong>
                        </p>
                        <p>
                            <span className="text-slate-500">Akun:</span>{' '}
                            <span className="text-slate-700 dark:text-slate-200">
                                {auth.user.email ?? auth.user.username ?? '-'}
                            </span>
                        </p>
                        <p>
                            <span className="text-slate-500">Role:</span>{' '}
                            <span className="font-mono text-xs font-semibold text-[#25539E] dark:text-sky-300">
                                {auth.user.role ?? '-'}
                            </span>
                        </p>
                    </div>

                    <div className="mt-6">
                        <Button variant="outline" className="w-full" asChild>
                            <Link href={logout()} method="post" as="button">
                                <LogOut className="size-4" />
                                <span>Keluar</span>
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
