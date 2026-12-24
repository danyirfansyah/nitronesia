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

## Emosi dan kepribadian pet

Kode ada di `public/js/emotions/`. Semua hanya tampilan, tidak memengaruhi fisika atau hasil balapan.

| Berkas | Isi |
|---|---|
| `personalities.js` | Watak tiap pet: tempo, ekspresi khas, reaksi, perilaku saat didiamkan |
| `expressions.js` | Bentuk dasar 12 emosi |
| `reactions.js` | Kejadian ke reaksi, prioritas, jeda, dan ambang suasana hati |
| `controller.js` | Mesin emosi: kebutuhan, suasana, emosi, memori |
| `behaviors.js`, `actions.js` | Gestur pendek dan aksi besar |
| `face.js` | Mulut, alis, rona pipi, air mata |
| `race.js` | Membaca keadaan balapan lalu memicu reaksi |
| `dialogue.js` | Kalimat pet, Indonesia dan Inggris |

## Teman yang ingat

Pet mengingat pengalaman nyata bersama pemain dan bersikap berbeda karenanya. Tidak ada pengaruh ke laju, item, atau lawan.

| Berkas | Isi |
|---|---|
| `core/events.js` | Daftar kejadian permainan dan pengirimnya |
| `companion/memory.js` | Tonggak, episode (maksimal 40 per pet), hitungan, dan pencarian menurut konteks |
| `companion/adaptation.js` | Keakraban, kedekatan, kebiasaan. Naik pelan, tidak pernah turun karena ditinggal |
| `companion/controller.js` | Pemilik data tiap pet, penghubung ke mesin emosi |
| `companion/dialogue.js`, `lines.js` | Kalimat dua bahasa dengan syarat, supaya pet tidak mengaku hal yang tidak terjadi |
| `companion/persistence.js` | Simpanan `nitronesia-teman`, terpisah dari rekor lama |
| `companion/journal.js` | Buku Cerita |

Alat pengembang: buka situs dengan `?debug=emotions` atau `?debug=companion` (datanya terpisah dari data pemain). Tes: `node --test tests/*.mjs` (Node 22+).
