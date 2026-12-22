# Nitronesia

Game balap 3D di browser dengan lima pet satwa Nusantara. Langsung main, tanpa akun.

**Main di sini:** https://nitronesia.danygames.workers.dev

![Balapan di Pantai Semangka](public/img/track-semangka.jpg)

## Isi

- 5 pet: Siu (tarsius), Dodo (komodo), Tapi (tapir), Rara (cendrawasih), Gili (trenggiling)
- 10 sirkuit dan 6 kendaraan
- Mode balapan, piala, lawan waktu, dan duel berdua satu layar
- Rumah Pet, komik mini, musik lofi
- Bahasa Indonesia dan Inggris
- Bisa dimainkan di laptop dan HP

## Kendali

| Aksi | Papan ketik |
|---|---|
| Jalan dan belok | WASD atau panah |
| Drift | Tahan Spasi sambil belok |
| Pakai item | E |
| Jeda atau keluar | Esc |

Duel berdua: Pemain 1 memakai WASD, Q, E. Pemain 2 memakai panah, titik, garis miring.

## Menjalankan di komputer

Tidak perlu proses build. Cukup jalankan server statis dari folder `public`:

```bash
npx serve public
```

## Struktur

| Berkas | Isi |
|---|---|
| `public/js/pets.js` | Bentuk, sifat, dan animasi pet |
| `public/js/vehicles.js` | Kendaraan |
| `public/js/tracks.js` | Data sirkuit. Ubah angka di sini untuk membuat sirkuit baru |
| `public/js/world.js`, `props.js` | Dunia dan dekorasi |
| `public/js/game.js` | Fisika, lawan komputer, item, kamera |
| `public/js/i18n.js` | Terjemahan Indonesia dan Inggris |
| `public/js/app.js` | Halaman, garasi, dan HUD |

Dibuat dengan [Three.js](https://threejs.org). Semua model 3D dibuat dari kode.
