#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# Script Setup & Initial Deploy SIPus (app_sipus) di Server Linux Mint 22.3
# Mengikuti arsitektur Multi-App: Shared MySQL 8.4 + NPM + Cloudflare Tunnel + Watchtower
# ==============================================================================

APP_DIR="${APP_DIR:-/opt/apps/app-sipus}"
CONTAINER_NAME="${CONTAINER_NAME:-app_sipus}"
IMAGE_NAME="${IMAGE_NAME:-ghcr.io/yayasan-putra-harapan/sipus:latest}"
MYSQL_CONTAINER="${MYSQL_CONTAINER:-shared_mysql}"
DB_NAME="${DB_NAME:-sipus_db}"
DB_USER="${DB_USER:-sipus_user}"
APP_URL="${APP_URL:-https://sipus.putraharapan.my.id}"

RUN_SEED=false
SKIP_DB=false

for arg in "$@"; do
    case "$arg" in
        --seed)
            RUN_SEED=true
            ;;
        --skip-db)
            SKIP_DB=true
            ;;
        -h|--help)
            cat <<'EOF'
Usage: ./setup-server.sh [OPTIONS]

Options:
  --seed      Jalankan `php artisan db:seed --force` setelah migrasi selesai (hanya untuk install pertama kali)
  --skip-db   Lewati pembuatan database & user di container shared_mysql
  -h, --help  Tampilkan bantuan ini

Environment variables opsional:
  APP_DIR, CONTAINER_NAME, IMAGE_NAME, MYSQL_CONTAINER,
  MYSQL_ROOT_PASSWORD, DB_NAME, DB_USER, DB_PASSWORD, MDM_API_TOKEN
EOF
            exit 0
            ;;
        *)
            echo "ERROR: Argumen tidak dikenal: $arg" >&2
            exit 1
            ;;
    esac
done

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

info() {
    printf '\033[1;34m[INFO]\033[0m %s\n' "$1"
}

warn() {
    printf '\033[1;33m[WARN]\033[0m %s\n' "$1"
}

err() {
    printf '\033[1;31m[ERROR]\033[0m %s\n' "$1" >&2
}

require_cmd() {
    if ! command -v "$1" >/dev/null 2>&1; then
        err "Command '$1' tidak ditemukan. Pastikan Docker sudah terinstall."
        exit 1
    fi
}

wait_for_app_ready() {
    local max_attempts=30
    local attempt=0

    info "Menunggu container ${CONTAINER_NAME} selesai migrasi dan siap melayani request..."
    until docker exec "$CONTAINER_NAME" curl -fsS http://127.0.0.1/up >/dev/null 2>&1; do
        attempt=$((attempt + 1))
        if [ "$attempt" -ge "$max_attempts" ]; then
            err "Container ${CONTAINER_NAME} belum merespons /up setelah $((max_attempts * 2)) detik."
            err "Cek log dengan: docker logs --tail 100 ${CONTAINER_NAME}"
            exit 1
        fi
        sleep 2
    done
}

# 1. Validasi prerequisite infrastruktur
require_cmd docker
if ! docker compose version >/dev/null 2>&1; then
    err "Plugin 'docker compose' tidak tersedia."
    exit 1
fi

for net in web-gateway db-network; do
    if ! docker network inspect "$net" >/dev/null 2>&1; then
        err "Docker network '${net}' belum ada. Buat dengan: docker network create ${net}"
        exit 1
    fi
done

if [ "$SKIP_DB" = false ] && ! docker ps --format '{{.Names}}' | grep -qx "$MYSQL_CONTAINER"; then
    err "Container MySQL '${MYSQL_CONTAINER}' tidak sedang berjalan."
    exit 1
fi

# 2. Siapkan direktori target di server
info "Menyiapkan direktori ${APP_DIR}..."
if [ ! -d "$APP_DIR" ]; then
    if ! mkdir -p "$APP_DIR" 2>/dev/null; then
        sudo mkdir -p "$APP_DIR"
        sudo chown -R "$USER:$USER" "$APP_DIR"
    fi
fi

# 3. Tulis docker-compose.yml
if [ -f "${SCRIPT_DIR}/docker-compose.yml" ]; then
    if [ ! "${SCRIPT_DIR}/docker-compose.yml" -ef "${APP_DIR}/docker-compose.yml" ]; then
        cp "${SCRIPT_DIR}/docker-compose.yml" "${APP_DIR}/docker-compose.yml"
    fi
else
    cat > "${APP_DIR}/docker-compose.yml" <<EOF
services:
  app-sipus:
    image: ${IMAGE_NAME}
    container_name: ${CONTAINER_NAME}
    restart: unless-stopped
    env_file:
      - .env
    volumes:
      - ./.env:/var/www/html/.env
      - sipus_storage_data:/var/www/html/storage/app/public
    networks:
      - web-gateway
      - db-network
    labels:
      - "com.centurylinklabs.watchtower.enable=true"

volumes:
  sipus_storage_data:
    name: sipus_storage_data

networks:
  web-gateway:
    external: true
  db-network:
    external: true
EOF
fi

# 4. Siapkan .env jika belum ada
ENV_FILE="${APP_DIR}/.env"
if [ -f "$ENV_FILE" ]; then
    info "File ${ENV_FILE} sudah ada — tidak ditimpa."
    DB_PASSWORD_ENV="$(grep -E '^DB_PASSWORD=' "$ENV_FILE" | head -n1 | cut -d'=' -f2- | sed -e 's/^"//' -e 's/"$//')"
else
    if [ -z "${DB_PASSWORD:-}" ]; then
        read -rsp "Masukkan password baru untuk user MySQL '${DB_USER}' (Enter = auto-generate): " DB_PASSWORD
        echo
        if [ -z "$DB_PASSWORD" ]; then
            if command -v openssl >/dev/null 2>&1; then
                DB_PASSWORD="$(openssl rand -hex 16)"
            else
                DB_PASSWORD="$(tr -dc 'A-Za-z0-9' </dev/urandom | head -c 24)"
            fi
            info "Password database digenerate otomatis untuk ${DB_USER}."
        fi
    fi

    if [ -z "${MDM_API_TOKEN:-}" ]; then
        read -rp "Masukkan MDM_API_TOKEN (boleh dikosongkan dulu, tekan Enter): " MDM_API_TOKEN
    fi

    cat > "$ENV_FILE" <<EOF
APP_NAME="SIPus Putra Harapan"
APP_ENV=production
APP_KEY=
APP_DEBUG=false
APP_URL=${APP_URL}

APP_LOCALE=en
APP_FALLBACK_LOCALE=en
APP_FAKER_LOCALE=id_ID

LOG_CHANNEL=stack
LOG_STACK=single
LOG_LEVEL=error

DB_CONNECTION=mysql
DB_HOST=${MYSQL_CONTAINER}
DB_PORT=3306
DB_DATABASE=${DB_NAME}
DB_USERNAME=${DB_USER}
DB_PASSWORD=${DB_PASSWORD}

SESSION_DRIVER=database
SESSION_LIFETIME=120
SESSION_ENCRYPT=false
SESSION_SECURE_COOKIE=true

BROADCAST_CONNECTION=log
FILESYSTEM_DISK=public
QUEUE_CONNECTION=database
CACHE_STORE=database

# Integrasi ke Master Data Management (MDM) via internal Docker Network
MDM_API_BASE_URL=http://app_master_data/api/v1
MDM_API_TOKEN=${MDM_API_TOKEN}
EOF
    chmod 600 "$ENV_FILE"
    DB_PASSWORD_ENV="$DB_PASSWORD"
    info "Berhasil membuat ${ENV_FILE}."
fi

# 5. Buat database & user di shared_mysql
if [ "$SKIP_DB" = false ]; then
    if [ -z "${MYSQL_ROOT_PASSWORD:-}" ]; then
        read -rsp "Masukkan password root MySQL (${MYSQL_CONTAINER}): " MYSQL_ROOT_PASSWORD
        echo
    fi

    if [ -z "${DB_PASSWORD_ENV:-}" ]; then
        err "DB_PASSWORD kosong di ${ENV_FILE}. Lengkapi DB_PASSWORD terlebih dahulu."
        exit 1
    fi

    SQL_ESCAPED_PASS="${DB_PASSWORD_ENV//\'/\'\'}"
    info "Membuat database '${DB_NAME}' dan user '${DB_USER}' di ${MYSQL_CONTAINER}..."
    docker exec -i -e MYSQL_PWD="$MYSQL_ROOT_PASSWORD" "$MYSQL_CONTAINER" mysql -u root <<EOSQL
CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS '${DB_USER}'@'%' IDENTIFIED WITH mysql_native_password BY '${SQL_ESCAPED_PASS}';
GRANT ALL PRIVILEGES ON \`${DB_NAME}\`.* TO '${DB_USER}'@'%';
FLUSH PRIVILEGES;
EOSQL
    info "Database '${DB_NAME}' siap."
fi

# 6. Pull image dan jalankan container
cd "$APP_DIR"
info "Menarik image ${IMAGE_NAME}..."
if ! docker compose pull; then
    err "Gagal pull image ${IMAGE_NAME}."
    err "Jika package GHCR masih private, ubah visibility package ke Public atau jalankan:"
    err "  docker login ghcr.io -u <GITHUB_USERNAME>"
    exit 1
fi

info "Menjalankan container ${CONTAINER_NAME}..."
docker compose up -d
wait_for_app_ready

# 7. Generate APP_KEY jika masih kosong di .env
CURRENT_APP_KEY="$(grep -E '^APP_KEY=' "$ENV_FILE" | head -n1 | cut -d'=' -f2-)"
if [ -z "$CURRENT_APP_KEY" ]; then
    info "Generate APP_KEY baru..."
    NEW_KEY="$(docker exec "$CONTAINER_NAME" php artisan key:generate --show | tr -d '\r\n')"
    if [ -z "$NEW_KEY" ]; then
        err "Gagal meng-generate APP_KEY."
        exit 1
    fi
    awk -v k="$NEW_KEY" 'BEGIN{FS=OFS="="} $1=="APP_KEY"{$0="APP_KEY=" k} {print}' "$ENV_FILE" > "${ENV_FILE}.tmp"
    mv "${ENV_FILE}.tmp" "$ENV_FILE"
    chmod 600 "$ENV_FILE"

    info "Recreate container agar APP_KEY baru aktif di env & cache..."
    docker compose up -d --force-recreate
    wait_for_app_ready
else
    info "APP_KEY sudah terisi."
fi

# 8. Opsional: jalankan seeder pertama kali
if [ "$RUN_SEED" = true ]; then
    info "Menjalankan database seeder..."
    docker exec "$CONTAINER_NAME" php artisan db:seed --force
fi

# 9. Pastikan permission storage & cache aman
docker exec "$CONTAINER_NAME" chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache
docker exec "$CONTAINER_NAME" chmod -R 775 /var/www/html/storage /var/www/html/bootstrap/cache

info "Selesai! Status container:"
docker ps --filter "name=${CONTAINER_NAME}"

cat <<EOF

Langkah berikutnya (jika belum dikonfigurasi):
1. Nginx Proxy Manager (http://IP_LOKAL_SERVER:81):
   - Domain Names       : sipus.putraharapan.my.id
   - Scheme             : http
   - Forward Hostname   : ${CONTAINER_NAME}
   - Forward Port       : 80
   - Centang            : Block Common Exploits & Websockets Support
   - SSL                : None

2. Cloudflare Zero Trust -> Tunnels -> Public Hostnames:
   - Subdomain          : sipus
   - Domain             : putraharapan.my.id
   - Type               : HTTP
   - URL                : http://localhost:80
   - HTTP Host Header   : sipus.putraharapan.my.id

3. Verifikasi akses di browser: ${APP_URL}
EOF
