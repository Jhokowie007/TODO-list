# 🔐 Panduan Keamanan XLSX Library

## ⚠️ PERINGATAN PENTING

**JANGAN menggunakan `npm install xlsx` untuk instalasi!** Versi di NPM registry sudah deprecated sejak 2022 dan mengandung kerentanan keamanan kritis.

---

## 🚨 Masalah Keamanan di NPM Registry

### 1. Status Deprecated

| Detail | Informasi |
|--------|-----------|
| **Versi NPM Terakhir** | 0.18.5 (2022) |
| **Versi Terbaru SheetJS** | 0.20.3+ (2026) |
| **Status** | Deprecated & Vulnerable |
| **Update Terakhir** | 4+ tahun yang lalu |

### 2. Kerentanan Keamanan yang Diketahui

#### CVE-2023-30533: Prototype Pollution
```
Severity: HIGH (7.5)
Impact: Code execution & data manipulation
Affected: XLSX versi < 0.19.3
Status: Tidak diperbaiki di NPM
```

**Skenario Serangan**:
```javascript
// File Excel malicious bisa memodifikasi prototype JavaScript
const data = XLSX.read(maliciousFile);
// Bisa menyebabkan: Object.prototype.polluted = "hacked"
```

#### ReDoS (Regular Expression Denial of Service)
```
Severity: MEDIUM (5.5)
Impact: Application crash / hang
Affected: XLSX versi < 0.20.0
Status: Tidak diperbaiki di NPM
```

**Skenario Serangan**:
```javascript
// File Excel dengan pattern tertentu bisa menyebabkan infinite loop
const data = XLSX.read(crafted_xlsx);
// Result: CPU 100%, aplikasi freeze/crash
```

### 3. Mengapa NPM Tidak Diupdate?

**Konflik Legal & Kebijakan**
- SheetJS LLC (pengembang) berselisih dengan NPM/GitHub sejak 2022
- Masalah terkait kebijakan distribusi dan lisensi
- SheetJS memutuskan untuk mandiri dengan CDN sendiri
- NPM menandai package sebagai deprecated untuk melindungi pengguna

---

## ✅ Solusi: Instalasi yang Aman

### Metode 1: CDN SheetJS (RECOMMENDED)

**Install via NPM dengan URL CDN**:
```bash
npm uninstall xlsx
npm install https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz
```

**Atau tambahkan ke package.json**:
```json
{
  "dependencies": {
    "xlsx": "https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz"
  }
}
```

**Verifikasi instalasi**:
```bash
npm list xlsx
```

Output yang benar:
```
xlsx@0.20.3 -> https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz
```

### Metode 2: Alternatif ExcelJS

Jika Anda lebih nyaman dengan package dari NPM registry:

```bash
npm install exceljs
```

**Kelebihan**:
- ✅ Aktif dikembangkan di NPM
- ✅ Update security rutin
- ✅ Fitur styling lengkap
- ✅ Well-maintained (1000+ commits/year)

**Kekurangan**:
- API berbeda dengan XLSX (perlu modifikasi kode)
- Performa sedikit lebih lambat untuk file besar
- Bundle size lebih besar (~200KB vs ~100KB gzipped)

---

## 🔍 Cara Mengecek Keamanan Instalasi Anda

### Quick Check

```bash
# Cek versi yang terinstall
npm list xlsx

# Cek vulnerabilities
npm audit
```

### Detail Check

**Script untuk mengecek versi**:
```javascript
// check-xlsx-version.js
import * as XLSX from 'xlsx';

console.log('XLSX Version:', XLSX.version);
console.log('Expected: 0.20.3 or higher');

if (XLSX.version && parseFloat(XLSX.version) < 0.20) {
  console.error('⚠️ UNSAFE VERSION! Please update to CDN version');
} else {
  console.log('✅ Safe version installed');
}
```

Run:
```bash
node check-xlsx-version.js
```

### CI/CD Pipeline Check

Tambahkan ke `.github/workflows/security.yml`:
```yaml
name: Security Check

on: [push, pull_request]

jobs:
  check-dependencies:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Check XLSX Version
        run: |
          XLSX_VERSION=$(npm list xlsx --depth=0 | grep xlsx@ | cut -d@ -f2)
          if [[ ! "$XLSX_VERSION" =~ ^0\.20\. ]]; then
            echo "⚠️ Unsafe XLSX version detected: $XLSX_VERSION"
            exit 1
          fi
          echo "✅ Safe XLSX version: $XLSX_VERSION"
```

---

## 🛡️ Best Practices

### 1. Validasi Input File

**SELALU** validasi file Excel yang diupload user:

```javascript
import * as XLSX from 'xlsx';

function safeReadExcel(file) {
  try {
    // Batasi ukuran file (misal: max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      throw new Error('File terlalu besar');
    }

    // Validasi tipe file
    const validTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel'
    ];
    
    if (!validTypes.includes(file.type)) {
      throw new Error('Tipe file tidak valid');
    }

    const workbook = XLSX.read(file, {
      type: 'binary',
      // Batasi jumlah sheet yang dibaca
      sheets: 10
    });

    return workbook;
  } catch (error) {
    console.error('Error reading Excel:', error);
    throw error;
  }
}
```

### 2. Sanitasi Data Output

```javascript
function sanitizeData(data) {
  return data.map(row => {
    const cleaned = {};
    for (const [key, value] of Object.entries(row)) {
      // Hindari prototype pollution
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        continue;
      }
      
      // Sanitasi value
      cleaned[key] = typeof value === 'string' 
        ? value.trim().substring(0, 1000) // Batasi panjang string
        : value;
    }
    return cleaned;
  });
}
```

### 3. Error Boundary untuk Excel Processing

```javascript
import { Component } from 'react';

class ExcelErrorBoundary extends Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Excel processing error:', error, errorInfo);
    // Log ke monitoring service (Sentry, etc.)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div>
          <h2>Gagal memproses file Excel</h2>
          <p>File mungkin rusak atau tidak valid.</p>
        </div>
      );
    }

    return this.props.children;
  }
}
```

### 4. Content Security Policy (CSP)

Tambahkan CSP header untuk melindungi dari XSS:

```html
<!-- Di index.html atau via server headers -->
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; 
               script-src 'self' https://cdn.sheetjs.com;
               object-src 'none';">
```

---

## 📊 Perbandingan Versi

| Aspek | NPM Registry (0.18.5) | CDN SheetJS (0.20.3) | ExcelJS |
|-------|----------------------|----------------------|---------|
| **Keamanan** | ❌ Vulnerable | ✅ Aman | ✅ Aman |
| **Update** | ❌ Sejak 2022 | ✅ Aktif | ✅ Aktif |
| **Performa** | ⚠️ Lambat | ✅ Cepat | ⚠️ Sedang |
| **Bundle Size** | 🟡 ~100KB | 🟡 ~100KB | 🔴 ~200KB |
| **Styling** | ❌ Terbatas | ❌ Terbatas | ✅ Lengkap |
| **API Stability** | ✅ Stabil | ✅ Stabil | ✅ Stabil |
| **Maintenance** | ❌ Ditinggalkan | ✅ Aktif | ✅ Sangat Aktif |

---

## 🔗 Referensi & Resources

### Official Documentation
- [SheetJS Official Site](https://sheetjs.com/)
- [SheetJS CDN](https://cdn.sheetjs.com/)
- [ExcelJS GitHub](https://github.com/exceljs/exceljs)

### Security Reports
- [CVE-2023-30533 - Prototype Pollution](https://nvd.nist.gov/vuln/detail/CVE-2023-30533)
- [Snyk Vulnerability Database](https://security.snyk.io/package/npm/xlsx)
- [GitHub Security Advisories](https://github.com/advisories?query=xlsx)

### Community & Support
- [SheetJS Issues](https://git.sheetjs.com/sheetjs/sheetjs/issues)
- [Stack Overflow - XLSX Tag](https://stackoverflow.com/questions/tagged/xlsx)

---

## 📞 Pertanyaan Umum (FAQ)

### Q: Apakah aman menggunakan XLSX di production?
**A**: Ya, **HANYA** jika Anda menggunakan versi dari CDN SheetJS (0.20.3+). Jangan gunakan versi NPM registry.

### Q: Bagaimana cara migrate dari NPM ke CDN?
**A**: 
```bash
npm uninstall xlsx
npm install https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz
# Tidak ada perubahan kode diperlukan
```

### Q: Apakah npm audit akan tetap warning?
**A**: Ya, karena NPM tidak bisa audit package dari luar registry. Ini normal dan bisa diabaikan jika Anda yakin menggunakan versi CDN.

### Q: Kapan harus switch ke ExcelJS?
**A**: 
- Jika butuh styling kompleks (bold, color, borders)
- Jika team lebih nyaman dengan NPM-only dependencies
- Jika butuh dukungan formula Excel yang lebih baik

### Q: Apakah versi CDN compatible dengan versi NPM?
**A**: Ya, API backward compatible. Kode yang ditulis untuk 0.18.5 akan tetap jalan di 0.20.3.

---

## ⚡ Quick Migration Checklist

- [ ] Uninstall XLSX dari NPM: `npm uninstall xlsx`
- [ ] Install dari CDN: `npm install https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz`
- [ ] Verifikasi versi: `npm list xlsx`
- [ ] Update package.json dengan URL CDN
- [ ] Test aplikasi untuk memastikan tidak ada breaking changes
- [ ] Update dokumentasi team tentang dependency ini
- [ ] Setup CI/CD check untuk mencegah downgrade

---

**Last Updated**: January 2026  
**Maintained by**: Excel Exporter Library Team

**🔒 Keamanan adalah prioritas. Jangan kompromi dengan dependency yang vulnerable!**