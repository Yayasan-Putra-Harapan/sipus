import type { ImgHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export default function AppLogoIcon({
    className,
    alt = 'Logo Yayasan Lembaga Pengembangan Anak Putra Harapan',
    ...props
}: ImgHTMLAttributes<HTMLImageElement>) {
    return (
        <img
            src="/Asset/logoyayasan.png"
            alt={alt}
            {...props}
            className={cn('object-contain', className)}
        />
    );
}
