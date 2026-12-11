# TegalSec Learn

Learning path offensive security dari komunitas TegalSec, live di https://learn.tegalsec.org

Jalur: Fundamental, Web & API Pentest, Mobile / Android, Red Team.

## Menambah atau mengubah resource

Semua isi jalur ada di `data/tracks/*.yaml`. Satu file per jalur, satu entri `stages` per tahap:

```yaml
resources:
  - name: Nama resource
    url: https://...
    note: Satu kalimat kenapa resource ini dipilih.
practice:
  - name: Nama lab
    url: https://...
blog:
  - slug-artikel-di-blog-tegalsec
```

Judul artikel blog diambil dari `data/blog.yaml`. Tambahkan slug baru di sana kalau menautkan artikel lain.

Aturan kurasi: hanya resource gratis, link harus hidup, tidak mencantumkan nama orang tanpa izin, dan tidak merujuk lembaga pemerintah.

## Build lokal

```bash
hugo server
```

Deploy otomatis ke GitHub Pages lewat `.github/workflows/deploy.yml` setiap push ke `main`.
