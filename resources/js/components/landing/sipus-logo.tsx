import { FOUNDATION_INFO } from './landing-data';

type SipusBrandProps = {
    compact?: boolean;
    inverted?: boolean;
};

export function SipusBrand({
    compact = false,
    inverted = false,
}: SipusBrandProps) {
    return (
        <div className="flex items-center gap-3">
            <img
                src="/Asset/logoyayasan.png"
                alt={`Logo ${FOUNDATION_INFO.foundationName}`}
                className="drop-shadow-2xs size-10 shrink-0 object-contain"
            />
            <div className="flex flex-col leading-none">
                <div className="flex items-center gap-1.5">
                    <span
                        className={`text-lg font-bold tracking-tight ${
                            inverted
                                ? 'text-white'
                                : 'text-[#0F2143] dark:text-white'
                        }`}
                    >
                        {FOUNDATION_INFO.systemName}
                    </span>
                    <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase ${
                            inverted
                                ? 'bg-white/15 text-sky-200'
                                : 'bg-[#EEF4FC] text-[#25539E] dark:bg-sky-950/70 dark:text-sky-300'
                        }`}
                    >
                        Perpustakaan
                    </span>
                </div>
                {!compact && (
                    <span
                        className={`mt-1 text-[11px] font-medium tracking-wide ${
                            inverted
                                ? 'text-sky-200/80'
                                : 'text-slate-500 dark:text-slate-400'
                        }`}
                    >
                        {FOUNDATION_INFO.foundationName}
                    </span>
                )}
            </div>
        </div>
    );
}
