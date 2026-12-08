# Panduan Deployment SIPus (`sipus.putraharapan.my.id`)

Panduan ini menyesuaikan deployment `sipus` (`https://github.com/Yayasan-Putra-Harapan/sipus`) dengan arsitektur Multi-App server Linux Mint 22.3 (Shared MySQL 8.4, Nginx Proxy Manager, Cloudflare Tunnel, GHCR, dan Watchtower).

## Ringkasan Konfigurasi Target

| Komponen             | Nilai                                                      |
| :------------------- | :--------------------------------------------------------- |
| **Domain Publik**    | `https://sipus.putraharapan.my.id`                         |
| **Container Name**   | `app_sipus`                                                |
| **Image GHCR**       | `ghcr.io/yayasan-putra-harapan/sipus:latest`               |
| **Folder di Server** | `/opt/apps/app-sipus`                                      |
| **Database & User**  | `sipus_db` / `sipus_user` (di container `shared_mysql`)    |
| **Storage Volume**   | `sipus_storage_data` -> `/var/www/html/storage/app/public` |
| **Network Docker**   | `web-gateway`, `db-network`                                |
| **MDM API Internal** | `http://app_master_data/api/v1`                            |

---

## Step 1: Push Kode & Build Image di GitHub Actions

Pastikan seluruh file Docker, workflow CI/CD, dan konfigurasi produksi Laravel sudah ter-commit dan ter-push ke branch `main`:

```bash
git status
git add .
git commit -m "ci: add production docker, github actions deploy, and server scripts"
git push origin main
```

Setelah push:

1. Buka tab **Actions** di repository GitHub `Yayasan-Putra-Harapan/sipus`.
2. Pastikan workflow **tests** dan **Build and Push Docker Image** selesai hijau.
3. Cek package `sipus` di **GitHub Packages** (menu **Packages** organisasi/repo):
    - Jika visibility package masih **Private**, ubah menjadi **Public** (Package settings -> Change visibility -> Public), **atau** pastikan token PAT di `auto_watchtower` (`REPO_PASS`) memiliki akses `read:packages` ke repository/organisasi ini dan jalankan `docker login ghcr.io` di server saat pull pertama.

---

## Step 2: Setup & Deploy di Server Linux Mint 22.3

Masuk ke server via SSH, lalu jalankan salah satu cara berikut:

### Opsi A: Otomatis dengan Script `deploy/setup-server.sh` (Direkomendasikan)

Salin `deploy/setup-server.sh` ke server (atau clone/copy folder `deploy`), lalu jalankan:

```bash
chmod +x setup-server.sh
./setup-server.sh --seed
```

> Catatan:
>
> - Hapus flag `--seed` jika dijalankan ulang setelah deployment pertama agar `DatabaseSeeder` tidak bentrok data duplikat.
> - Script akan otomatis membuat `/opt/apps/app-sipus`, `.env`, `docker-compose.yml`, database `sipus_db`, user `sipus_user`, menarik image GHCR, generate `APP_KEY`, menjalankan migrasi (`entrypoint.sh`), dan memperbaiki permission storage.

### Opsi B: Langkah Manual (Jika Tidak Memakai Script)

1. **Buat database & user di `shared_mysql`:**

    ```bash
    docker exec -it shared_mysql mysql -u root -p -e "
    CREATE DATABASE IF NOT EXISTS sipus_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    CREATE USER IF NOT EXISTS 'sipus_user'@'%' IDENTIFIED WITH mysql_native_password BY 'GANTI_PASSWORD_AMAN';
    GRANT ALL PRIVILEGES ON sipus_db.* TO 'sipus_user'@'%';
    FLUSH PRIVILEGES;
    "
    ```

2. **Siapkan folder & `.env` di `/opt/apps/app-sipus`:**

    ```bash
    mkdir -p /opt/apps/app-sipus
    cd /opt/apps/app-sipus
    ```

    Salin isi `deploy/.env.production.example` menjadi `/opt/apps/app-sipus/.env` (isi `DB_PASSWORD`, dan isi `MDM_API_TOKEN` jika token dari MDM sudah dibuat), dan salin `deploy/docker-compose.yml` menjadi `/opt/apps/app-sipus/docker-compose.yml`.

3. **Pull image, jalankan container, & generate `APP_KEY`:**
    ```bash
    docker compose pull
    docker compose up -d
    docker exec -it app_sipus php artisan key:generate --show
    ```
    Masukkan output `base64:...` ke baris `APP_KEY=` di `/opt/apps/app-sipus/.env`, lalu recreate container dan jalankan seeder awal:
    ```bash
    docker compose up -d --force-recreate
    docker exec -it app_sipus php artisan db:seed --force
    ```

---

## Step 3: Daftarkan Proxy Host di Nginx Proxy Manager (NPM)

1. Buka dashboard NPM: `http://IP_LOKAL_SERVER:81`.
2. Masuk ke **Proxy Hosts** -> **Add Proxy Host**:
    - **Domain Names**: `sipus.putraharapan.my.id`
    - **Scheme**: `http`
    - **Forward Hostname / IP**: `app_sipus`
    - **Forward Port**: `80`
    - Centang **Block Common Exploits** & **Websockets Support**
    - Tab **SSL**: pilih **None** (SSL ditangani oleh Cloudflare Edge)
3. Klik **Save**.

---

## Step 4: Daftarkan Subdomain di Cloudflare Tunnel

1. Buka **Cloudflare Zero Trust Dashboard** -> **Networks** -> **Tunnels** -> pilih tunnel aktif server.
2. Tab **Public Hostnames** -> **Add a public hostname**:
    - **Subdomain**: `sipus`
    - **Domain**: `putraharapan.my.id`
    - **Path**: _(kosongkan)_
    - **Type**: `HTTP`
    - **URL**: `http://localhost:80`
    - **Additional application settings** -> **HTTP** -> **HTTP Host Header**: `sipus.putraharapan.my.id`
3. Klik **Save hostname**.

---

## Step 5: Integrasi Token MDM (Jika Sudah Siap)

1. Login admin di `https://mdm.putraharapan.my.id/api-tokens`.
2. Buat token Sanctum baru untuk aplikasi SIPus (misal: `Token_Aplikasi_SIPus`).
3. Masukkan token tersebut ke `/opt/apps/app-sipus/.env` pada baris `MDM_API_TOKEN=...`.
4. Recreate container agar `.env` baru terbaca dan cache config diperbarui:
    ```bash
    cd /opt/apps/app-sipus
    docker compose up -d --force-recreate
    ```

---

## Step 6: Verifikasi Production & Auto-Deploy

1. Cek container dan healthcheck di server:
    ```bash
    docker ps --filter "name=app_sipus"
    docker logs --tail 50 app_sipus
    ```
2. Buka `https://sipus.putraharapan.my.id` di browser dan pastikan halaman tampil normal dengan HTTPS valid serta aset CSS/JS termuat tanpa error di Console/Network.
3. Cek endpoint health Laravel: `https://sipus.putraharapan.my.id/up`.
4. Untuk update berikutnya, cukup push ke branch `main`: GitHub Actions akan build & push image baru ke GHCR, lalu `auto_watchtower` akan menarik image baru dalam ~60 detik dan `entrypoint.sh` otomatis menjalankan `php artisan migrate --force` serta `php artisan optimize`.
