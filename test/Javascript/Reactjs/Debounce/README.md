# useDebounce Hook

Custom React hook untuk menunda pembaruan nilai hingga pengguna berhenti mengetik/berinteraksi dalam periode waktu tertentu.

## 📋 Deskripsi

`useDebounce` adalah hook yang mengimplementasikan teknik debouncing untuk mengoptimalkan performa aplikasi dengan mengurangi jumlah operasi yang dipicu oleh input user yang cepat (seperti pencarian real-time, validasi, atau API calls).

## 🎯 Use Cases

- **Search/Filter**: Mengurangi API calls / penyaringan data saat user mengetik di search box
- **Auto-save**: Menyimpan data hanya setelah user berhenti mengetik
- **Form Validation**: Validasi field setelah user selesai mengetik
- **Resize Events**: Menangani window resize tanpa spam event

## 📦 Installation
```bash
# Copy file ke project
src/hooks/useDebounce.js
# atau
src/utils/useDebounce.js
```

## 🚀 Usage

### Basic Setup
```javascript
import { useState, useMemo } from "react";
import useDebounce from "./utils/useDebounce.js";

function StudentList() {
  const [queryList, setQueryList] = useState("");
  const [dataList, setDataList] = useState([
    // Data siswa: { nama_siswa, umur_siswa, asal_sekolah_siswa }
  ]);

  // Debounce query dengan delay default 500ms
  const queryListDebounced = useDebounce(queryList);

  // Custom delay (opsional)
  const queryListDebounced = useDebounce(queryList, 300);
```

### 🔍 Method 1: Search di Semua Kolom (Otomatis)

**Keuntungan:**
- ✅ Tidak perlu update code saat ada kolom baru
- ✅ Code lebih singkat
- ✅ Cocok untuk tabel dinamis

**Kekurangan:**
- ⚠️ Search di semua kolom termasuk ID internal
- ⚠️ Tidak bisa custom mapping untuk boolean/enum
```javascript
const searchEveryKeys = useMemo(() => {
  if (!queryListDebounced) return dataList;

  const searchTerm = queryListDebounced.toLowerCase();
  
  return dataList.filter(item =>
    Object.values(item).some(value => {
      if (value === null || value === undefined) return false;
      return value.toString().toLowerCase().includes(searchTerm);
    })
  );
}, [dataList, queryListDebounced]);
```

### 🎯 Method 2: Search di Kolom Tertentu (Manual)

**Keuntungan:**
- ✅ Full control kolom mana yang dicari
- ✅ Bisa custom mapping (contoh: boolean → "aktif"/"nonaktif")
- ✅ Performance lebih baik untuk tabel besar
- ✅ User-friendly search terms

**Kekurangan:**
- ⚠️ Harus update manual saat ada kolom baru
```javascript
const customKeys = useMemo(() => {
  if (!queryListDebounced) return dataList;

  const searchTerm = queryListDebounced.toLowerCase();
  
  return dataList.filter(item => 
    item?.nama_siswa?.toLowerCase().includes(searchTerm) ||
    item?.umur_siswa?.toString().includes(searchTerm) ||
    item?.asal_sekolah_siswa?.toLowerCase().includes(searchTerm)
  );
}, [dataList, queryListDebounced]);
```

### 🔑 Method 3: Search di Satu Kolom

**Use case:** Saat hanya perlu search di kolom utama (seperti nama)
```javascript
const singleKey = useMemo(() => {
  if (!queryListDebounced) return dataList;

  const searchTerm = queryListDebounced.toLowerCase();
  
  return dataList.filter(item =>
    item?.nama_siswa?.toLowerCase().includes(searchTerm)
  );
}, [dataList, queryListDebounced]);
```

### 📝 Complete Example
```javascript
import { useState, useMemo } from "react";
import useDebounce from "./utils/useDebounce.js";

export default function StudentTable() {
  const [queryList, setQueryList] = useState("");
  const [dataList, setDataList] = useState([
    { id: 1, nama_siswa: "Budi", umur_siswa: 17, asal_sekolah_siswa: "SMAN 1" },
    { id: 2, nama_siswa: "Ani", umur_siswa: 16, asal_sekolah_siswa: "SMAN 2" },
  ]);

  const queryListDebounced = useDebounce(queryList, 300);

  // Pilih salah satu method di atas
  const filteredData = useMemo(() => {
    if (!queryListDebounced) return dataList;

    const searchTerm = queryListDebounced.toLowerCase();
    
    return dataList.filter(item =>
      Object.values(item).some(value => {
        if (value === null || value === undefined) return false;
        return value.toString().toLowerCase().includes(searchTerm);
      })
    );
  }, [dataList, queryListDebounced]);

  return (
    <div>
      <input
        type="text"
        value={queryList}
        onChange={(e) => setQueryList(e.target.value)}
        placeholder="Cari siswa..."
      />
      
      <table>
        <thead>
          <tr>
            <th>Nama</th>
            <th>Umur</th>
            <th>Asal Sekolah</th>
          </tr>
        </thead>
        <tbody>
          {filteredData.map(siswa => (
            <tr key={siswa.id}>
              <td>{siswa.nama_siswa}</td>
              <td>{siswa.umur_siswa}</td>
              <td>{siswa.asal_sekolah_siswa}</td>
            </tr>
          ))}
        </tbody>
      </table>
      
      <p>Menampilkan {filteredData.length} dari {dataList.length} siswa</p>
    </div>
  );
}
```

## 💡 Tips & Best Practices

### 1. Gunakan useMemo, bukan useEffect
```javascript
// ❌ SALAH - Menyebabkan re-render berlebihan
useEffect(() => {
  const filtered = dataList.filter(...);
  setFilteredData(filtered);
}, [queryListDebounced]);

// ✅ BENAR - Hanya compute ulang saat dependency berubah
const filteredData = useMemo(() => {
  return dataList.filter(...);
}, [dataList, queryListDebounced]);
```

### 2. Pilih Delay yang Tepat
```javascript
// UI feedback cepat (150-200ms)
const debounced = useDebounce(value, 150);

// Search/filter standard (300-500ms)
const debounced = useDebounce(value, 300);

// Auto-save/expensive operations (1000-2000ms)
const debounced = useDebounce(value, 1000);
```

### 3. Selalu Cek Null/Undefined
```javascript
// ✅ BENAR - Aman dari error
item?.nama_siswa?.toLowerCase().includes(searchTerm)

// ❌ SALAH - Bisa error jika null
item.nama_siswa.toLowerCase().includes(searchTerm)
```

### 4. Convert Number ke String untuk Search
```javascript
// ✅ BENAR - Bisa search angka
item?.umur_siswa?.toString().includes(searchTerm)

// ❌ SALAH - Number tidak punya method toLowerCase
item?.umur_siswa?.toLowerCase().includes(searchTerm)
```

## ⚡ Performance Comparison

### Tanpa Debounce
```
User ketik: "Budi" (4 karakter) dalam 1 detik
Filter operation: 4x
- "B" → filter 1000 data
- "Bu" → filter 1000 data
- "Bud" → filter 1000 data
- "Budi" → filter 1000 data
Total: 4000 operasi filter ❌
```

### Dengan Debounce (300ms)
```
User ketik: "Budi" (4 karakter) dalam 1 detik
Filter operation: 1x
- "Budi" → filter 1000 data (setelah user selesai)
Total: 1000 operasi filter ✅
Penghematan: 75% operasi!
```

## 🐛 Common Mistakes

### ❌ Mistake 1: Debounce di wrong place
```javascript
// SALAH
const debouncedSetQuery = useDebounce(setQueryList, 500);
```

### ✅ Fix:
```javascript
// BENAR
const [query, setQuery] = useState("");
const debouncedQuery = useDebounce(query, 500);
```

### ❌ Mistake 2: Pakai debounced value di input
```javascript
// SALAH - Input akan lag
<input value={queryListDebounced} onChange={...} />
```

### ✅ Fix:
```javascript
// BENAR - Input responsive
<input value={queryList} onChange={(e) => setQueryList(e.target.value)} />
```

## 📊 API Reference

### Parameters

| Parameter | Type | Default | Required | Description |
|-----------|------|---------|----------|-------------|
| `value` | `any` | - | ✅ Yes | Nilai yang ingin di-debounce |
| `delay` | `number` | `500` | ❌ No | Waktu tunda dalam milidetik |

### Returns

| Type | Description |
|------|-------------|
| `any` | Nilai yang sudah di-debounce, diperbarui setelah delay |

### Delay Fallback

Jika parameter `delay` invalid (NaN, null, undefined), otomatis fallback ke **500ms**.
```javascript
useDebounce(value);           // delay = 500ms
useDebounce(value, 300);      // delay = 300ms
useDebounce(value, "abc");    // delay = 500ms (fallback)
useDebounce(value, null);     // delay = 500ms (fallback)
```

## 📝 License

MIT

---

**Dibuat dengan ❤️ untuk performa React yang lebih baik**