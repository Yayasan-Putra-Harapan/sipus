import { Form, Head } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/login';

type Props = {
    status?: string;
};

export default function Login({ status }: Props) {
    return (
        <>
            <Head title="Masuk — SIPus" />

            {status && (
                <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-center text-sm font-medium text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300">
                    {status}
                </div>
            )}

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-4"
            >
                {({ processing, errors }) => (
                    <div className="grid gap-4">
                        <div className="grid gap-1.5">
                            <Label
                                htmlFor="email"
                                className="text-xs font-semibold tracking-wider text-slate-600 uppercase dark:text-slate-300"
                            >
                                Email / Username
                            </Label>
                            <Input
                                id="email"
                                type="text"
                                name="email"
                                required
                                autoFocus
                                tabIndex={1}
                                autoComplete="username"
                                placeholder="email@siswa.putraharapan.my.id"
                                className="h-11 rounded-xl border-slate-200 bg-[#F8FAFE] px-3.5 text-sm transition-colors focus-visible:border-[#25539E] focus-visible:bg-white dark:border-slate-700 dark:bg-slate-900 dark:focus-visible:bg-slate-900"
                            />
                            <InputError message={errors.email} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label
                                htmlFor="password"
                                className="text-xs font-semibold tracking-wider text-slate-600 uppercase dark:text-slate-300"
                            >
                                Kata Sandi
                            </Label>
                            <PasswordInput
                                id="password"
                                name="password"
                                required
                                tabIndex={2}
                                autoComplete="current-password"
                                placeholder="Masukkan kata sandi"
                                className="h-11 rounded-xl border-slate-200 bg-[#F8FAFE] px-3.5 text-sm transition-colors focus-visible:border-[#25539E] focus-visible:bg-white dark:border-slate-700 dark:bg-slate-900 dark:focus-visible:bg-slate-900"
                            />
                            <InputError message={errors.password} />
                        </div>

                        <div className="flex items-center space-x-2.5 pt-0.5">
                            <Checkbox
                                id="remember"
                                name="remember"
                                tabIndex={3}
                                className="rounded-md border-slate-300 data-[state=checked]:border-[#14274E] data-[state=checked]:bg-[#14274E] dark:border-slate-600 dark:data-[state=checked]:border-[#2E62B4] dark:data-[state=checked]:bg-[#2E62B4]"
                            />
                            <Label
                                htmlFor="remember"
                                className="text-sm font-normal text-slate-600 dark:text-slate-300"
                            >
                                Ingat saya di perangkat ini
                            </Label>
                        </div>

                        <Button
                            type="submit"
                            className="mt-1 h-11 w-full rounded-xl bg-[#14274E] text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#1D386E] hover:shadow-md dark:bg-[#2E62B4] dark:hover:bg-[#3A75CF]"
                            tabIndex={4}
                            disabled={processing}
                            data-test="login-button"
                        >
                            {processing ? (
                                <Spinner />
                            ) : (
                                <ArrowRight className="size-4" />
                            )}
                            <span>Masuk ke Sistem</span>
                        </Button>
                    </div>
                )}
            </Form>
        </>
    );
}

Login.layout = {
    title: 'Masuk ke SIPus',
    description:
        'Masukkan email dan kata sandi akun Anda untuk mengakses layanan perpustakaan.',
};
