// Taman Ceria — main.ts
// Program penyerahan entry: menyalin game/ dan screenshots/ ke /output
// lalu menulis /output/dossier.json dengan buildDossier dari vendor/makefun-game.ts.
// Berjalan dua kali dengan byte yang identik (deterministik, tanpa waktu acak).
import { chmodSync, cpSync, lstatSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const root = new URL('.', import.meta.url).pathname;

// JANGAN pernah menghapus /output itu sendiri: di grader, parent /output (/)
// read-only dan proses jalan sebagai uid 65534, jadi rmdir gagal EACCES.
// Buat dulu foldernya, lalu hapus hanya ISINYA satu per satu.
mkdirSync(outDir, { recursive: true });

// Hapus satu entry di dalam /output. File hasil salinan dari /bot (read-only)
// ikut membawa mode 0444/0555, jadi sebelum dihapus entry dibuat writable
// dulu secara rekursif — kalau tidak, rmSync gagal EACCES pada direktori
// read-only yang masih berisi file.
function removeEntry(target: string): void {
  try {
    const st = lstatSync(target);
    if (st.isDirectory()) {
      chmodSync(target, 0o700);
      for (const child of readdirSync(target)) {
        removeEntry(join(target, child));
      }
    } else {
      chmodSync(target, 0o600);
    }
  } catch {
    // chmod boleh gagal (mis. entry bukan milik proses ini) — rmSync di
    // bawah tetap dicoba; kalau memang tidak bisa dihapus, errornya yang bicara.
  }
  rmSync(target, { recursive: true, force: true });
}

for (const entry of readdirSync(outDir)) {
  removeEntry(join(outDir, entry));
}

cpSync(join(root, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(root, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

try {
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log('Taman Ceria: dossier written to ' + join(outDir, 'dossier.json'));
} catch (err) {
  console.error('Taman Ceria: buildDossier gagal:', err instanceof Error ? err.message : err);
  process.exitCode = 1;
}
