// Build: node build.mjs  ->  main.js (plugin) & server/Code.gs (Apps Script)
import fs from 'fs';
const core = fs.readFileSync('src/core.js', 'utf8');
const client = fs.readFileSync('src/client.js', 'utf8');
const adapter = fs.readFileSync('src/server-adapter.js', 'utf8');
const ver = JSON.parse(fs.readFileSync('manifest.json', 'utf8')).version;
const verServer = (core.match(/DOCU_VERSION = '([^']+)'/) || [])[1] || ver;
const banner = `/* DocUsaha (Doc-U) v${ver} — dibuat otomatis oleh build.mjs dari folder src/. */\n`;
const bannerServer = `/* DocUsaha (Doc-U) — server Apps Script v${verServer} — dibuat otomatis oleh build.mjs dari folder src/. */\n`;
if (!client.includes('/*__CORE__*/')) throw new Error('penanda CORE hilang');
fs.writeFileSync('main.js', banner + client.replace('/*__CORE__*/', core));
fs.mkdirSync('server', { recursive: true });
const panduan = `/* ==========================================================================
 * CARA MEMASANG / MEMPERBARUI (server v${verServer})
 * 1. Buka Google Sheet DocUsaha → Ekstensi → Apps Script.
 * 2. Hapus SELURUH isi Code.gs, tempel seluruh file ini, klik Simpan (ikon disket).
 * 3. Pasang baru  : jalankan fungsi "setup" (pilih di atas → Jalankan), lalu
 *                   Terapkan → Deployment baru → Aplikasi web (Jalankan sebagai: Saya, Akses: Siapa saja).
 *    Memperbarui  : Terapkan → Kelola deployment → ✏️ → Versi: "Versi baru" → Terapkan.
 *                   URL /exec tetap sama, plugin tidak perlu diubah.
 * 4. Jangan menulis ID / alamat spreadsheet di file ini.
 * ========================================================================== */
`;
fs.writeFileSync('server/Code.gs', bannerServer + panduan + core + '\n\n' + adapter);
console.log('OK main.js', fs.statSync('main.js').size, 'bytes · server/Code.gs', fs.statSync('server/Code.gs').size, 'bytes');
