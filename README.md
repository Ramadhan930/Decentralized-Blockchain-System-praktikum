# Decentralized Blockchain System

Proyek simulasi Blockchain menggunakan Node.js dan Express untuk membangun jaringan terdesentralisasi dengan 5 node yang saling tersinkronisasi.

## Fitur
- **Proof of Work (PoW)** untuk konsensus blok.
- **Jaringan Terdesentralisasi** dengan fitur *broadcast* node dan transaksi.
- **Reward Penambangan** otomatis untuk node yang melakukan *mining*.
- **Sinkronisasi Blok** di seluruh jaringan.

## Cara Menjalankan
1. Clone repositori ini.
2. Jalankan `npm install`.
3. Jalankan kelima node di terminal yang berbeda:
   - `npm run node1`
   - `npm run node2` (dst sampai node5).
4. Hubungkan node melalui endpoint `/register-and-broadcast-node`.
