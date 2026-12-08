#!/bin/sh
set -e

cd /var/www/html

# Pastikan direktori runtime tersedia
mkdir -p storage/framework/cache/data \
    storage/framework/sessions \
    storage/framework/views \
    storage/logs \
    storage/app/public \
    bootstrap/cache

# Tunggu MySQL siap saat host server reboot (maksimal 30 detik)
if [ "${DB_CONNECTION:-mysql}" = "mysql" ]; then
    DB_WAIT_HOST="${DB_HOST:-shared_mysql}"
    DB_WAIT_PORT="${DB_PORT:-3306}"
    ATTEMPT=0
    MAX_ATTEMPTS=15

    until DB_WAIT_HOST="$DB_WAIT_HOST" DB_WAIT_PORT="$DB_WAIT_PORT" php -r 'exit(@fsockopen(getenv("DB_WAIT_HOST"), (int) getenv("DB_WAIT_PORT"), $e, $s, 2) ? 0 : 1);' 2>/dev/null; do
        ATTEMPT=$((ATTEMPT + 1))
        if [ "$ATTEMPT" -ge "$MAX_ATTEMPTS" ]; then
            echo "ERROR: Cannot connect to MySQL at ${DB_WAIT_HOST}:${DB_WAIT_PORT} after ${MAX_ATTEMPTS} attempts." >&2
            break
        fi
        echo "Waiting for MySQL at ${DB_WAIT_HOST}:${DB_WAIT_PORT} (${ATTEMPT}/${MAX_ATTEMPTS})..."
        sleep 2
    done
fi

# Bersihkan cache file lama (tanpa menyentuh tabel database cache yang belum dimigrasi)
php artisan config:clear
php artisan route:clear
php artisan view:clear
php artisan event:clear

# Buat symlink storage jika belum ada
if [ ! -L /var/www/html/public/storage ]; then
    php artisan storage:link
fi

# Migrasi database otomatis pada setiap start/restart image baru
php artisan migrate --force

# Bersihkan cache aplikasi (tabel cache sudah ada) lalu cache ulang untuk production
php artisan optimize:clear
php artisan optimize

# Pastikan www-data memiliki akses tulis ke logs, framework cache, dan storage
chown -R www-data:www-data storage/logs storage/framework bootstrap/cache
chown www-data:www-data storage/app/public

exec "$@"
