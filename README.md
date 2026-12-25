# Reinvy Gateway

Node 24. Salin .env.example ke .env, ganti kredensial, lalu npm ci, npm test dan npm start. SDK dikunci di vendor/ agar image dapat dibuat mandiri. RUN_INTEGRATION=1 npm test juga memerlukan Core uji dengan provider mock, key api:local-gateway dan REINVY_CORE_URL yang sesuai.

API_KEYS berisi pasangan ID dan kunci dipisah koma, misalnya alice:key1,bob:key2. Kunci hanya untuk server tepercaya. Buat key acak dan JWT_SECRET berbeda minimal 32 karakter. Saat merotasi, tambahkan key baru dengan ID sama, migrasikan konsumen lalu hapus key lama dan restart semua replika. JWT terikat pada key aktif. Gunakan HTTPS dan batasi origin di reverse proxy. Jangan memasukkan API key dalam frontend.

## Coba dengan Compose lokal

```sh
curl -s http://127.0.0.1:3210/v1/auth/token -H 'Content-Type: application/json' -d '{"api_key":"demo-local-only"}'
# Simpan nilai data.token sebagai TOKEN di shell
curl -N http://127.0.0.1:3210/v1/chat/stream -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d '{"message":"Halo","session":"riset"}'
```

Dashboard /dashboard/ menerima JWT sementara dan menampilkan penggunaan serta sesi pemilik. Token tidak ditulis ke penyimpanan browser. Lihat openapi.json untuk endpoint. Prefix /api/v1 juga didukung. Tempatkan Idempotency-Key pada chat tersimpan untuk mencegah duplikasi. SSE menghasilkan delta, done atau error. Batalkan melalui AbortController.

Workspace mendukung new, sessions, models, list, add, done, remove, calculate, search, web, speech, transcribe dan export. Add menerima kind fact/document/task/reminder. Untuk pengingat gunakan due ISO dan zone IANA. Pengingat API dapat dipantau dari list atau webhook operator. Untuk dokumen gunakan text atau pdf dalam base64 tanpa awalan. Gunakan research pada chat untuk menyertakan sumber. Data gambar menggunakan image data URI PNG, JPEG atau WebP. Transkripsi menerima audio data URI MP3. Layanan media eksternal dan pencarian web dinonaktifkan secara bawaan.
