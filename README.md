# Sedia Aku Sebelum Hujan — Lyric Video (Remotion)

1920x1080 · 90fps · potongan lagu 1:40 – 2:19 (±39.5 detik).

## Render di GitHub Actions
1. Upload isi folder ini ke repo GitHub.
2. Tab **Actions → Render Video → Run workflow**.
3. Unduh hasilnya di bagian **Artifacts**.

## Lokal
```
npm install
npm run dev      # preview di Remotion Studio
npm run render   # output out/video.mp4
```

## Edit cepat (`src/data.ts`)
- `T0` / `T1`: awal & akhir potongan lagu (detik).
- `LINES`: lirik + timing per kata.
- `SCENES`: gaya tiap baris (tone, type, deco, klip, foto).
- Foto polaroid: `public/photos/*.jpg` (diambil dari klip).
