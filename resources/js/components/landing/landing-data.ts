export type JenjangKey = 'tk' | 'sd' | 'smp' | 'sma';

export type NavItem = {
    label: string;
    href: string;
};

export type HeroHighlight = {
    title: string;
    description: string;
    icon: 'graduationCap' | 'bookOpen' | 'shieldCheck';
};

export type ShelfBook = {
    title: string;
    category: string;
    spineColor: string;
    accentColor: string;
};

export type JenjangProfile = {
    key: JenjangKey;
    shortName: string;
    fullName: string;
    focus: string;
    description: string;
    serviceNote: string;
    loanWindow: string;
    dotColorClass: string;
    badgeClass: string;
    shelfBooks: ShelfBook[];
};

export type ServiceFeature = {
    id: string;
    title: string;
    description: string;
    icon: 'search' | 'bookUp' | 'rotateCcw' | 'clipboardList';
};

export type StartStep = {
    number: string;
    title: string;
    description: string;
};

export const FOUNDATION_INFO = {
    systemName: 'SIPus',
    systemFullName: 'Sistem Informasi Perpustakaan',
    foundationName: 'Yayasan Putra Harapan',
    location: 'Purwokerto Barat, Banyumas',
};

export const NAV_ITEMS: NavItem[] = [
    { label: 'Tentang', href: '#tentang' },
    { label: 'Jenjang', href: '#jenjang' },
    { label: 'Layanan', href: '#layanan' },
    { label: 'Cara mulai', href: '#cara-mulai' },
];

export const HERO_HIGHLIGHTS: HeroHighlight[] = [
    {
        title: 'Empat Jenjang',
        description: 'TK, SD, SMP, dan SMA',
        icon: 'graduationCap',
    },
    {
        title: 'Katalog Buku',
        description: 'Cek judul & ketersediaan',
        icon: 'bookOpen',
    },
    {
        title: 'Sirkulasi Tertib',
        description: 'Pinjam & kembali terpantau',
        icon: 'shieldCheck',
    },
];

export const JENJANG_PROFILES: JenjangProfile[] = [
    {
        key: 'tk',
        shortName: 'TK',
        fullName: 'Taman Kanak-Kanak',
        focus: 'Literasi Dini & Cerita Bergambar',
        description:
            'Mendukung pengenalan membaca sejak dini melalui koleksi buku bergambar, dongeng anak, dan pendampingan peminjaman bersama guru kelas.',
        serviceNote: 'Peminjaman didampingi guru / wali kelas',
        loanWindow: '5 Hari Baca',
        dotColorClass: 'bg-amber-500',
        badgeClass:
            'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800/60',
        shelfBooks: [
            {
                title: 'Cerita Fabel Nusantara',
                category: 'Dongeng',
                spineColor: 'from-amber-500 to-orange-600',
                accentColor: 'bg-amber-200/80',
            },
            {
                title: 'Mengenal Huruf & Warna',
                category: 'Literasi Dini',
                spineColor: 'from-sky-500 to-blue-700',
                accentColor: 'bg-sky-200/80',
            },
            {
                title: 'Petualangan Kebun Sekolah',
                category: 'Bergambar',
                spineColor: 'from-emerald-500 to-teal-700',
                accentColor: 'bg-emerald-200/80',
            },
        ],
    },
    {
        key: 'sd',
        shortName: 'SD',
        fullName: 'Sekolah Dasar',
        focus: 'Kebiasaan Baca & Pengetahuan Dasar',
        description:
            'Menumbuhkan minat baca harian siswa kelas 1–6 dengan koleksi fiksi anak, ensiklopedia bergambar, dan bacaan pengayaan kelas.',
        serviceNote: 'Peminjaman mingguan & pojok baca kelas',
        loanWindow: '7 Hari Baca',
        dotColorClass: 'bg-sky-500',
        badgeClass:
            'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-800/60',
        shelfBooks: [
            {
                title: 'Ensiklopedia Tata Surya',
                category: 'Sains Dasar',
                spineColor: 'from-[#1B3A70] to-[#2E62B4]',
                accentColor: 'bg-sky-200/80',
            },
            {
                title: 'Misteri Taman Bacaan',
                category: 'Fiksi Anak',
                spineColor: 'from-sky-500 to-cyan-700',
                accentColor: 'bg-cyan-100/80',
            },
            {
                title: 'Ragam Budaya Indonesia',
                category: 'Pengetahuan',
                spineColor: 'from-amber-500 to-amber-700',
                accentColor: 'bg-amber-200/80',
            },
        ],
    },
    {
        key: 'smp',
        shortName: 'SMP',
        fullName: 'Sekolah Menengah Pertama',
        focus: 'Penunjang Pelajaran & Proyek',
        description:
            'Membantu siswa menelusuri buku referensi mata pelajaran, literatur remaja, dan sumber bacaan untuk tugas maupun proyek belajar.',
        serviceNote: 'Akses katalog & pengajuan pinjam mandiri',
        loanWindow: '7–14 Hari',
        dotColorClass: 'bg-blue-600',
        badgeClass:
            'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/60 dark:text-blue-200 dark:border-blue-800/60',
        shelfBooks: [
            {
                title: 'Logika & Pemecahan Masalah',
                category: 'Matematika',
                spineColor: 'from-[#14274E] to-[#25539E]',
                accentColor: 'bg-sky-200/80',
            },
            {
                title: 'Eksperimen IPA Terapan',
                category: 'Proyek Sains',
                spineColor: 'from-blue-600 to-indigo-800',
                accentColor: 'bg-blue-200/80',
            },
            {
                title: 'Jejak Ilmuwan Dunia',
                category: 'Biografi',
                spineColor: 'from-slate-700 to-slate-900',
                accentColor: 'bg-amber-300/80',
            },
        ],
    },
    {
        key: 'sma',
        shortName: 'SMA',
        fullName: 'Sekolah Menengah Atas',
        focus: 'Referensi Akademik & Karya Ilmiah',
        description:
            'Menyediakan akses terstruktur untuk buku teks lanjutan, referensi karya tulis ilmiah, dan bahan persiapan studi lanjut.',
        serviceNote: 'Sirkulasi referensi & pemantauan tenggat',
        loanWindow: '14 Hari Baca',
        dotColorClass: 'bg-[#14274E] dark:bg-indigo-400',
        badgeClass:
            'bg-indigo-50 text-indigo-900 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-200 dark:border-indigo-800/60',
        shelfBooks: [
            {
                title: 'Metodologi Riset Remaja',
                category: 'Karya Ilmiah',
                spineColor: 'from-[#0F2143] to-[#1D3B73]',
                accentColor: 'bg-amber-300/90',
            },
            {
                title: 'Pengantar Ekonomi Modern',
                category: 'Referensi',
                spineColor: 'from-[#25539E] to-[#4A89D8]',
                accentColor: 'bg-white/80',
            },
            {
                title: 'Kimia Organik Lanjutan',
                category: 'Sains Lanjut',
                spineColor: 'from-indigo-700 to-slate-900',
                accentColor: 'bg-sky-200/80',
            },
        ],
    },
];

export const SERVICE_FEATURES: ServiceFeature[] = [
    {
        id: 'katalog',
        title: 'Katalog & Koleksi Buku',
        description:
            'Telusuri daftar buku perpustakaan beserta kategori, kode rak, dan informasi ketersediaan eksemplar sebelum berkunjung.',
        icon: 'search',
    },
    {
        id: 'peminjaman',
        title: 'Pengajuan & Peminjaman Buku',
        description:
            'Ajukan dan catat peminjaman buku dengan cepat. Petugas perpustakaan memverifikasi setiap transaksi secara tertib.',
        icon: 'bookUp',
    },
    {
        id: 'pengembalian',
        title: 'Pengembalian & Status Pinjam',
        description:
            'Pantau batas waktu pengembalian, status buku yang sedang dipinjam, serta catatan keterlambatan dalam satu tampilan rapi.',
        icon: 'rotateCcw',
    },
    {
        id: 'rekapitulasi',
        title: 'Informasi & Rekapitulasi Layanan',
        description:
            'Riwayat peminjaman, pengembalian, dan data koleksi tersusun otomatis menjadi laporan layanan perpustakaan sekolah.',
        icon: 'clipboardList',
    },
];

export const START_STEPS: StartStep[] = [
    {
        number: '01',
        title: 'Masuk dengan Akun Sekolah',
        description:
            'Klik tombol Masuk untuk mengakses portal menggunakan akun siswa, guru, atau petugas perpustakaan Yayasan Putra Harapan.',
    },
    {
        number: '02',
        title: 'Cari Buku & Ajukan Peminjaman',
        description:
            'Telusuri koleksi buku yang tersedia sesuai jenjang pendidikanmu, lalu ajukan peminjaman melalui layanan SIPus.',
    },
    {
        number: '03',
        title: 'Pantau Status & Kembalikan Tepat Waktu',
        description:
            'Lihat daftar buku yang sedang dipinjam beserta tanggal pengembalian agar layanan perpustakaan tetap tertib.',
    },
];
