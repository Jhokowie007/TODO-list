# Excel Exporter Library

Library JavaScript untuk mengekspor data ke format Excel (.xlsx) dengan dukungan single-sheet dan multi-sheet.

## 📋 Daftar Isi

- [Instalasi](#instalasi)
- [Dependencies](#dependencies)
- [Fitur](#fitur)
- [Penggunaan](#penggunaan)
  - [Single Sheet Export](#single-sheet-export)
  - [Multi Sheet Export](#multi-sheet-export)
  - [Export dengan Custom Headers](#export-dengan-custom-headers)
  - [Konfigurasi Lanjutan](#konfigurasi-lanjutan)
- [API Reference](#api-reference)
- [Contoh Lengkap](#contoh-lengkap)
- [Troubleshooting](#troubleshooting)
- [Changelog](#changelog)

---

## 🚀 Instalasi

### ⚠️ PENTING: Instalasi XLSX yang Aman (2026)

**JANGAN** menggunakan instalasi NPM standar karena versi di NPM registry sudah deprecated dan mengandung kerentanan keamanan sejak 2022.

#### ✅ Metode 1: Instalasi dari CDN Resmi SheetJS (RECOMMENDED)

```bash
# Install xlsx dari CDN resmi SheetJS (versi terbaru & aman)
npm install https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz

# Install dependencies lainnya
npm install file-saver react-toastify
```

Atau tambahkan langsung ke `package.json`:

```json
{
  "dependencies": {
    "xlsx": "https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz",
    "file-saver": "^2.0.5",
    "react-toastify": "^11.0.5"
  }
}
```

Kemudian jalankan:
```bash
npm install
```

#### ✅ Metode 2: Gunakan Alternatif ExcelJS (Aktif di NPM)

Jika Anda lebih memilih library yang aktif di NPM registry:

```bash
npm install exceljs file-saver react-toastify
```

> **Catatan**: Jika menggunakan ExcelJS, Anda perlu memodifikasi import di library ini dari `xlsx` menjadi `exceljs`. ExcelJS memiliki API yang sedikit berbeda namun lebih lengkap dalam hal styling.

### Dengan Yarn

```bash
# SheetJS dari CDN
yarn add https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz file-saver react-toastify

# Atau ExcelJS
yarn add exceljs file-saver react-toastify
```

## 📦 Dependencies

Library ini membutuhkan:

- **`xlsx`** (SheetJS) - Untuk manipulasi file Excel
  - ⚠️ Harus diinstall dari CDN resmi: `https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz`
  - ❌ **JANGAN** install dari NPM (`npm install xlsx`) - versi ini deprecated & vulnerable
  - 🔒 **Kerentanan Keamanan di NPM**: CVE-2023-30533 (Prototype Pollution), ReDoS
  - 📅 **Versi NPM terakhir**: 0.18.5 (2022) - sudah tidak diupdate lagi
  
- **`file-saver`** - Untuk menyimpan file di browser
  - ✅ Aman diinstall dari NPM
  
- **`react-toastify`** - Untuk notifikasi
  - ✅ Aman diinstall dari NPM
  - ⚙️ Optional, bisa diganti dengan sistem notifikasi lain

### 🔄 Cek Versi XLSX yang Terinstall

Pastikan Anda menggunakan versi yang aman:

```bash
npm list xlsx
```

Output yang benar:
```
xlsx@0.20.3 -> https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz
```

Jika muncul peringatan deprecated atau versi < 0.20.x, segera update menggunakan metode di atas.

## ✨ Fitur

### Improvements dari Versi Sebelumnya

✅ **Validasi Data Lebih Ketat**
- Validasi struktur multi-sheet yang lebih robust
- Pengecekan tipe data yang lebih detail
- Handling untuk data kosong atau invalid

✅ **Sanitasi Nama yang Lebih Baik**
- Sanitasi nama sheet sesuai batasan Excel (max 31 karakter)
- Sanitasi nama file untuk menghindari karakter ilegal
- Handling duplikasi nama sheet otomatis

✅ **Konfigurasi yang Lebih Fleksibel**
- Default config yang dapat di-override
- Opsi untuk menambahkan timestamp ke nama file
- Kustomisasi lebar kolom
- Format tanggal yang dapat disesuaikan

✅ **Error Handling yang Lebih Baik**
- Return value (boolean) untuk success/failure
- Error message yang lebih deskriptif
- Warning untuk sheet yang kosong (skip, bukan error)

✅ **Utility Functions Tambahan**
- Export dengan custom headers
- Export dengan styling sederhana
- Helper functions yang dapat digunakan secara terpisah

✅ **Async/Await Support**
- Function sekarang async dan return Promise
- Memudahkan chaining dan error handling

## 📖 Penggunaan

### Single Sheet Export

```javascript
import exportToExcel from './excel-exporter';

// Data sederhana
const data = [
  { id: 1, nama: "John Doe", email: "john@example.com" },
  { id: 2, nama: "Jane Smith", email: "jane@example.com" }
];

// Export dengan konfigurasi minimal
await exportToExcel(data, {
  fileName: "Data_Users",
  sheetName: "Users"
});
```

### Multi Sheet Export

```javascript
import exportToExcel from './excel-exporter';

const multiSheetData = [
  {
    name: "Penjualan",
    data: [
      { tanggal: "2024-01-01", total: 1000000 },
      { tanggal: "2024-01-02", total: 1500000 }
    ]
  },
  {
    name: "Pembelian",
    data: [
      { tanggal: "2024-01-01", total: 800000 },
      { tanggal: "2024-01-02", total: 900000 }
    ]
  }
];

await exportToExcel(multiSheetData, {
  fileName: "Laporan_Bulanan"
});
```

### Export dengan Custom Headers

```javascript
import { exportWithCustomHeaders } from './excel-exporter';

const data = [
  { user_id: 1, user_name: "John", user_email: "john@example.com" },
  { user_id: 2, user_name: "Jane", user_email: "jane@example.com" }
];

// Definisikan mapping header
const headers = [
  { key: "user_id", label: "ID Pengguna" },
  { key: "user_name", label: "Nama Lengkap" },
  { key: "user_email", label: "Alamat Email" }
];

await exportWithCustomHeaders(data, headers, {
  fileName: "Data_Pengguna",
  sheetName: "Pengguna"
});
```

### Konfigurasi Lanjutan

```javascript
await exportToExcel(data, {
  // Nama file (tanpa ekstensi)
  fileName: "Laporan_Penjualan",
  
  // Nama sheet (untuk single-sheet)
  sheetName: "Data Penjualan",
  
  // Format tanggal di Excel
  dateFormat: "dd/mm/yyyy hh:mm:ss",
  
  // Durasi toast notification (ms)
  autoClose: 2000,
  
  // Tambahkan timestamp ke nama file
  includeTimestamp: true,
  
  // Custom lebar kolom (dalam karakter)
  columnWidths: [10, 25, 20, 15]
});
```

## 📚 API Reference

### `exportToExcel(inputData, options)`

Function utama untuk export data ke Excel.

#### Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `inputData` | `Array` atau `Array<SheetObject>` | ✅ | - | Data yang akan diekspor |
| `options` | `Object` | ❌ | `{}` | Konfigurasi export |

#### Options Object

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `fileName` | `string` | `Export_YYYY-MM-DD` | Nama file output |
| `sheetName` | `string` | `"Data"` | Nama sheet (single-sheet mode) |
| `dateFormat` | `string` | `"yyyy-mm-dd hh:mm:ss"` | Format tanggal Excel |
| `autoClose` | `number` | `1000` | Durasi toast (ms) |
| `includeTimestamp` | `boolean` | `false` | Tambah timestamp ke filename |
| `columnWidths` | `Array<number>` | `null` | Array lebar kolom custom |

#### Return Value

`Promise<boolean>` - `true` jika berhasil, `false` jika gagal

#### SheetObject Structure (untuk multi-sheet)

```javascript
{
  name: string,    // Nama sheet
  data: Array      // Array of objects
}
```

### `exportWithCustomHeaders(data, headers, options)`

Export dengan custom header mapping.

#### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `data` | `Array<Object>` | ✅ | Data sumber |
| `headers` | `Array<HeaderObject>` | ✅ | Mapping header |
| `options` | `Object` | ❌ | Options sama seperti `exportToExcel` |

#### HeaderObject Structure

```javascript
{
  key: string,     // Key dari data object
  label: string    // Label yang akan muncul di Excel
}
```

## 💡 Contoh Lengkap

### Contoh 1: Export Data Transaksi dengan Timestamp

```javascript
const transactions = [
  { id: 1, date: new Date(), customer: "PT ABC", amount: 5000000 },
  { id: 2, date: new Date(), customer: "PT XYZ", amount: 7500000 }
];

const success = await exportToExcel(transactions, {
  fileName: "Transaksi_Harian",
  sheetName: "Transaksi",
  includeTimestamp: true,
  dateFormat: "dd/mm/yyyy"
});

if (success) {
  console.log("Export berhasil!");
}
```

### Contoh 2: Multi-sheet Report dengan Custom Widths

```javascript
const salesData = [
  { product: "Laptop", qty: 10, price: 15000000 },
  { product: "Mouse", qty: 50, price: 150000 }
];

const purchaseData = [
  { supplier: "PT Supplier A", amount: 50000000 },
  { supplier: "PT Supplier B", amount: 75000000 }
];

await exportToExcel([
  { name: "Penjualan", data: salesData },
  { name: "Pembelian", data: purchaseData }
], {
  fileName: "Laporan_Keuangan_Q1",
  includeTimestamp: true,
  columnWidths: [20, 10, 15] // Custom column widths
});
```

### Contoh 3: Export dengan Error Handling

```javascript
try {
  const result = await exportToExcel(data, {
    fileName: "Report"
  });
  
  if (result) {
    // Export berhasil
    console.log("File berhasil dibuat");
  } else {
    // Export gagal (data kosong, dll)
    console.log("Export dibatalkan");
  }
} catch (error) {
  // Error teknis
  console.error("Terjadi kesalahan:", error);
}
```

### Contoh 4: Export dari API Response

```javascript
import exportToExcel from './excel-exporter';

async function exportUsersData() {
  try {
    // Fetch data dari API
    const response = await fetch('/api/users');
    const users = await response.json();
    
    // Export ke Excel
    await exportToExcel(users, {
      fileName: `Users_Export_${new Date().toLocaleDateString()}`,
      sheetName: "Data Pengguna",
      columnWidths: [10, 25, 30, 15]
    });
  } catch (error) {
    console.error("Error:", error);
  }
}
```

## 🔧 Troubleshooting

### 1. Peringatan Deprecated saat Install XLSX

**Masalah**: Muncul pesan `deprecated` atau `vulnerability` saat install xlsx.

**Penyebab**: Anda menggunakan versi dari NPM registry yang sudah tidak diupdate sejak 2022.

**Solusi**: 
```bash
# Hapus versi lama
npm uninstall xlsx

# Install dari CDN resmi
npm install https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz

# Atau update package.json
```

Di `package.json`:
```json
{
  "dependencies": {
    "xlsx": "https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz"
  }
}
```

### 2. Toast Notification Tidak Muncul

**Masalah**: Notifikasi tidak tampil setelah export.

**Solusi**: Pastikan `ToastContainer` sudah dirender di aplikasi:

```javascript
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function App() {
  return (
    <>
      <ToastContainer />
      {/* Your app components */}
    </>
  );
}
```

### 3. Nama Sheet Terpotong

**Masalah**: Nama sheet terpotong atau berubah.

**Solusi**: Excel membatasi nama sheet maksimal 31 karakter. Library otomatis memotong nama yang terlalu panjang. Gunakan nama yang lebih pendek atau biarkan library menanganinya.

### 4. Format Tanggal Tidak Sesuai

**Masalah**: Tanggal tidak terformat dengan benar di Excel.

**Solusi**: Pastikan data tanggal dalam format `Date` object atau string ISO:

```javascript
// ✅ Benar
{ date: new Date() }
{ date: "2024-01-01T10:30:00Z" }

// ❌ Salah
{ date: "01/01/2024" } // String format lokal
```

### 5. File Tidak Otomatis Download

**Masalah**: File tidak terdownload di browser tertentu.

**Solusi**: Pastikan browser mendukung `Blob` dan `saveAs`. Untuk browser lama, gunakan polyfill.

### 6. Error: "Tidak ada data untuk diekspor"

**Masalah**: Muncul error meskipun ada data.

**Solusi**: Periksa struktur data:
- Single-sheet: harus array of objects
- Multi-sheet: harus array of `{name, data}` objects

```javascript
// ✅ Single-sheet benar
exportToExcel([{id: 1}, {id: 2}])

// ✅ Multi-sheet benar
exportToExcel([
  { name: "Sheet1", data: [{id: 1}] }
])

// ❌ Salah
exportToExcel({id: 1}) // Bukan array
```

### 7. Error: Module not found 'xlsx'

**Masalah**: Import error setelah instalasi.

**Solusi**: 
1. Pastikan xlsx sudah terinstall dengan benar
2. Restart development server
3. Clear node_modules dan reinstall:

```bash
rm -rf node_modules package-lock.json
npm install
```

### 8. Vulnerability Warning dari npm audit

**Masalah**: `npm audit` menampilkan vulnerability untuk xlsx.

**Solusi**: Ini normal jika Anda menggunakan versi dari CDN SheetJS. NPM tidak bisa mengaudit package dari luar registry. Anda bisa mengabaikan warning ini karena:
- Versi CDN adalah versi terbaru yang aman (0.20.3+)
- Kerentanan hanya ada di versi NPM registry (0.18.5)

Untuk menghilangkan warning:
```bash
npm audit --omit=dev
```

Atau tambahkan ke `package.json`:
```json
{
  "overrides": {
    "xlsx": "https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz"
  }
}
```

## 📝 Changelog

### Version 2.0.0 (Current - January 2026)

**🔐 Security Updates**
- Updated XLSX dependency ke versi 0.20.3 dari CDN SheetJS
- Fixed CVE-2023-30533 (Prototype Pollution) dengan menggunakan versi aman
- Fixed ReDoS vulnerability dengan update ke versi terbaru
- Dokumentasi lengkap tentang instalasi yang aman

**✨ New Features**
- Async/await support dengan Promise return
- Export dengan custom headers (`exportWithCustomHeaders`)
- Opsi untuk menambahkan timestamp otomatis
- Custom column widths support
- Validasi multi-sheet yang lebih robust

**🔧 Improvements**
- Sanitasi nama sheet dan file yang lebih baik
- Error handling yang lebih deskriptif
- Auto-skip empty sheets (dengan warning)
- Duplikasi nama sheet otomatis ditangani
- Default config yang lebih sensible
- Dokumentasi troubleshooting yang lengkap

**🐛 Bug Fixes**
- Fixed: Sheet name dengan karakter ilegal
- Fixed: File name dengan ekstensi ganda
- Fixed: Crash ketika data kosong di multi-sheet
- Fixed: Memory leak pada file besar

**⚠️ Breaking Changes**
- Function sekarang async, harus pakai `await`
- Default filename format berubah
- Return value sekarang boolean
- **CRITICAL**: XLSX dependency HARUS diinstall dari CDN SheetJS, bukan NPM registry

### Version 1.0.0 (Legacy - Pre-2022)

- Initial release
- Single dan multi-sheet export
- Basic error handling
- Toast notifications
- ⚠️ Menggunakan XLSX dari NPM (deprecated & vulnerable)

---

## 📄 License

MIT License - Silakan gunakan untuk proyek pribadi maupun komersial.

## 🔐 Keamanan & Best Practices

### Mengapa Tidak Menggunakan XLSX dari NPM?

Library `xlsx` di NPM registry publik memiliki masalah serius:

1. **Tidak Diupdate Sejak 2022**
   - Versi terakhir di NPM: `0.18.5` (sudah 4+ tahun tidak diupdate)
   - Versi terbaru dari SheetJS: `0.20.3+`

2. **Kerentanan Keamanan yang Diketahui**
   - **CVE-2023-30533**: Prototype Pollution vulnerability
   - **ReDoS (Regular Expression Denial of Service)**: Bisa menyebabkan crash aplikasi
   - Tidak ada patch keamanan yang dirilis di NPM

3. **Konflik Developer dengan NPM**
   - Pengembang SheetJS (SheetJS LLC) menghentikan distribusi di NPM sejak 2022
   - Masalah legal dan kebijakan dengan NPM/GitHub
   - Semua update baru hanya dirilis di CDN mandiri mereka

### Verifikasi Instalasi yang Aman

Cek instalasi Anda saat ini:

```bash
npm list xlsx
```

✅ **Output yang AMAN**:
```
xlsx@0.20.3 -> https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz
```

❌ **Output yang TIDAK AMAN**:
```
xlsx@0.18.5 (deprecated)
```

### Update ke Versi Aman

Jika Anda masih menggunakan versi NPM lama:

```bash
# 1. Hapus versi lama
npm uninstall xlsx

# 2. Install versi aman dari CDN
npm install https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz

# 3. Verifikasi
npm list xlsx
```

### Alternatif: ExcelJS

Jika Anda tidak nyaman dengan instalasi dari CDN eksternal, gunakan **ExcelJS** yang aktif di NPM:

```bash
npm install exceljs file-saver react-toastify
```

**Kelebihan ExcelJS**:
- ✅ Aktif dikembangkan di NPM registry
- ✅ Update keamanan rutin
- ✅ Fitur styling yang lebih lengkap
- ✅ API yang modern dan well-documented

**Kekurangan ExcelJS**:
- Perlu modifikasi kode (API berbeda dengan XLSX)
- Sedikit lebih lambat untuk file besar
- Bundle size lebih besar

### Referensi Keamanan

- [Snyk Vulnerability Database - XLSX](https://security.snyk.io/package/npm/xlsx)
- [SheetJS Official CDN](https://cdn.sheetjs.com/)
- [CVE-2023-30533 Details](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2023-30533)

## 🤝 Contributing

Kontribusi sangat diterima! Silakan buat issue atau pull request di repository ini.

## 📮 Support

Jika ada pertanyaan atau masalah, silakan buat issue di repository atau hubungi maintainer.

---

**Made with ❤️ for Indonesian Developers**