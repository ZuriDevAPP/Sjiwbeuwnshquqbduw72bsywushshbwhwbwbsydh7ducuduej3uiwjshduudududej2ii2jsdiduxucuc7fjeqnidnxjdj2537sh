# About You — macOS desktop x text-object x MV mograph (1920x1080, 60 fps)

Klip lagu 2:14–3:33 (79 dtk = 4740 frame). Semua gerak fungsi murni dari waktu `t`; kamera & kursor memakai Hermite berskala-waktu (kecepatan kontinu, tanpa lonjakan).

## Render
    npm ci
    npm run typecheck
    npm run draft      # setengah resolusi untuk cek cepat
    npm run render     # final -> out/december.mp4 (ganti nama di package.json bila perlu)
Kalau Chrome gagal diunduh: `npx remotion browser ensure` atau `--browser-executable=/path/chrome`.

## Alur (detik dari awal klip)
| Waktu | Lirik | Scene |
|---|---|---|
| 0,85 | Hold on and hope... our way back | Maps: kamera chase 3D mengikuti rute, pin jatuh di "end" |
| 10,28 | Do you think I have forgotten? | Photos: wajah memudar, blur, partikel |
| 15,54 | Do you think I have forgotten? | Spotlight: pencarian, "No Results" |
| 20,28 | ...forgotten about you? | Teks 3D extrude, kamera terbang menembus kata + objek neon |
| 30,26 | Do you think I have forgotten? | Finder: file diseret ke Trash |
| 35,28 | Do you think I have forgotten? | Dialog Empty Trash, kursor ragu lalu Cancel |
| 40,54 | ...forgotten about you? | Time Machine: terowongan jendela masa lalu |
| 51,28 | And there was something about you... | Notes: huruf terhapus dari ingatan |
| 55,31 | ...made my heart surrender | Health: ECG, kamera berdenyut tiap detak |
| 60,60 | I'll miss you on a train | Kereta malam (MV) |
| 63,14 | I'll miss you in the morning | Clock + matahari terbit |
| 65,66 | I never know what to think about | Activity Monitor: proses "memikirkanmu" 99.9% |
| 70,06 | I think about you (so don't let go) | Force Quit -> "Don't Let Go" |
| 75,55 | About you (so don't let go) | Finale ABOUT YOU, kamera mundur, kartu PRESENT BY YAMZZ |

Watermark: "PRESENT BY YAMZZ" di menu bar, notifikasi intro, dan kartu akhir; "tiktok : @ymzzzoff" redup di tengah bawah.

## File penting
- `src/styles/About.tsx` — jadwal, kamera (CAM), kursor, overlay MV (letterbox, grain, bloom)
- `src/about/scenes_a|b|c.tsx` — isi tiap scene; `src/macos/*` — menu bar, Dock, jendela, ikon
- `public/lyrics.json` (sync kata, sudah dikurangi 134 dtk), `public/song.mp3` (klip), `public/wallpaper.jpg`
