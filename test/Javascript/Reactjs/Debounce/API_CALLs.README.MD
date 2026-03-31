# useDebounce Hook - API Version

## 🌐 Usage dengan API Calls (Axios)

### Method 1: Search dengan API GET

**Use case:** Autocomplete, search suggestions, real-time search
```javascript
import { useState, useEffect } from "react";
import useDebounce from "./utils/useDebounce.js";
import axios from "axios";

export default function AutocompleteSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const queryDebounced = useDebounce(query, 500);

  useEffect(() => {
    // Skip jika query kosong
    if (!queryDebounced) {
      setResults([]);
      return;
    }

    // Fetch data dari API
    const fetchResults = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await axios.get('/api/search', {
          params: { q: queryDebounced }
        });
        setResults(response.data);
      } catch (err) {
        setError(err.message);
        console.error('Search error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [queryDebounced]);

  return (
    <div>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Cari siswa..."
      />
      
      {loading && <p>Mencari...</p>}
      {error && <p className="error">Error: {error}</p>}
      
      <ul>
        {results.map(item => (
          <li key={item.id}>{item.nama_siswa}</li>
        ))}
      </ul>
    </div>
  );
}
```

### Method 2: Search dengan POST (Advanced Filtering)

**Use case:** Complex search dengan multiple filters
```javascript
import { useState, useEffect } from "react";
import useDebounce from "./utils/useDebounce.js";
import axios from "axios";

export default function AdvancedSearch() {
  const [filters, setFilters] = useState({
    nama: "",
    kelas: "",
    jurusan: ""
  });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  // Debounce semua filters
  const filtersDebounced = useDebounce(filters, 500);

  useEffect(() => {
    const fetchResults = async () => {
      // Skip jika semua filter kosong
      const hasFilters = Object.values(filtersDebounced).some(val => val !== "");
      if (!hasFilters) {
        setResults([]);
        return;
      }

      setLoading(true);

      try {
        const response = await axios.post('/api/search/advanced', {
          filters: filtersDebounced
        });
        setResults(response.data);
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [filtersDebounced]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  return (
    <div>
      <input
        value={filters.nama}
        onChange={(e) => handleFilterChange('nama', e.target.value)}
        placeholder="Nama siswa..."
      />
      <input
        value={filters.kelas}
        onChange={(e) => handleFilterChange('kelas', e.target.value)}
        placeholder="Kelas..."
      />
      <input
        value={filters.jurusan}
        onChange={(e) => handleFilterChange('jurusan', e.target.value)}
        placeholder="Jurusan..."
      />
      
      {loading && <p>Mencari...</p>}
      
      <table>
        <tbody>
          {results.map(siswa => (
            <tr key={siswa.id}>
              <td>{siswa.nama_siswa}</td>
              <td>{siswa.kelas}</td>
              <td>{siswa.jurusan}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

### Method 3: Dengan AbortController (Cancel Previous Requests)

**Keuntungan:**
- ✅ Cancel request sebelumnya jika user masih mengetik
- ✅ Hemat bandwidth dan resource
- ✅ Hindari race condition
```javascript
import { useState, useEffect } from "react";
import useDebounce from "./utils/useDebounce.js";
import axios from "axios";

export default function SearchWithCancel() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const queryDebounced = useDebounce(query, 500);

  useEffect(() => {
    if (!queryDebounced) {
      setResults([]);
      return;
    }

    // Create AbortController untuk cancel request
    const controller = new AbortController();

    const fetchResults = async () => {
      setLoading(true);

      try {
        const response = await axios.get('/api/search', {
          params: { q: queryDebounced },
          signal: controller.signal  // Pass signal untuk cancel
        });
        setResults(response.data);
      } catch (err) {
        // Ignore error jika request di-cancel
        if (axios.isCancel(err)) {
          console.log('Request canceled:', err.message);
        } else {
          console.error('Search error:', err);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchResults();

    // Cleanup: Cancel request saat component unmount atau query berubah
    return () => {
      controller.abort();
    };
  }, [queryDebounced]);

  return (
    <div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search..."
      />
      {loading && <p>Loading...</p>}
      <ul>
        {results.map(item => (
          <li key={item.id}>{item.name}</li>
        ))}
      </ul>
    </div>
  );
}
```

### Method 4: Dengan Custom Axios Instance

**Use case:** Saat pakai baseURL, interceptors, headers, dll
```javascript
import { useState, useEffect } from "react";
import useDebounce from "./utils/useDebounce.js";
import api from "./services/api.js"; // Custom axios instance

export default function SearchWithCustomAPI() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const queryDebounced = useDebounce(query, 500);

  useEffect(() => {
    if (!queryDebounced) {
      setResults([]);
      return;
    }

    const controller = new AbortController();

    const fetchResults = async () => {
      setLoading(true);

      try {
        // Menggunakan custom axios instance
        const response = await api.get('/students/search', {
          params: { 
            q: queryDebounced,
            limit: 10
          },
          signal: controller.signal
        });
        
        setResults(response.data.results);
      } catch (err) {
        if (!axios.isCancel(err)) {
          console.error('Search error:', err);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchResults();

    return () => controller.abort();
  }, [queryDebounced]);

  return (
    <div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search students..."
      />
      {loading && <div className="spinner">Loading...</div>}
      <div className="results">
        {results.map(student => (
          <div key={student.id} className="card">
            <h3>{student.nama_siswa}</h3>
            <p>{student.kelas} - {student.jurusan}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

### Method 5: Hybrid (Local Filter + API Pagination)

**Use case:** Filter local data dulu, baru fetch dari API jika perlu
```javascript
import { useState, useEffect, useMemo } from "react";
import useDebounce from "./utils/useDebounce.js";
import axios from "axios";

export default function HybridSearch() {
  const [query, setQuery] = useState("");
  const [localData, setLocalData] = useState([]); // Data yang sudah di-fetch
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const queryDebounced = useDebounce(query, 300);

  // Filter local data dulu
  const filteredLocal = useMemo(() => {
    if (!queryDebounced) return localData;

    const searchTerm = queryDebounced.toLowerCase();
    return localData.filter(item =>
      item.nama_siswa.toLowerCase().includes(searchTerm)
    );
  }, [localData, queryDebounced]);

  // Fetch dari API jika local tidak cukup
  useEffect(() => {
    if (!queryDebounced || filteredLocal.length >= 10) return;

    const fetchFromAPI = async () => {
      setLoading(true);

      try {
        const response = await axios.get('/api/students/search', {
          params: { 
            q: queryDebounced,
            page: page 
          }
        });
        
        // Merge dengan local data
        setLocalData(prev => {
          const newData = response.data.results;
          const uniqueData = newData.filter(
            item => !prev.some(p => p.id === item.id)
          );
          return [...prev, ...uniqueData];
        });
      } catch (err) {
        console.error('API error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFromAPI();
  }, [queryDebounced, page]);

  return (
    <div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search..."
      />
      
      {loading && <p>Loading more...</p>}
      
      <div>
        {filteredLocal.map(student => (
          <div key={student.id}>{student.nama_siswa}</div>
        ))}
      </div>
      
      {filteredLocal.length === 0 && !loading && (
        <p>Tidak ada hasil</p>
      )}
    </div>
  );
}
```

## ⚡ Performance Tips untuk API

### 1. Set Delay Berdasarkan Network
```javascript
// WiFi cepat: delay pendek
const queryDebounced = useDebounce(query, 300);

// Mobile/3G: delay lebih panjang untuk hemat data
const queryDebounced = useDebounce(query, 800);
```

### 2. Gunakan Minimum Character Threshold
```javascript
useEffect(() => {
  // Hanya search jika minimal 3 karakter
  if (queryDebounced.length < 3) {
    setResults([]);
    return;
  }

  fetchResults();
}, [queryDebounced]);
```

### 3. Cache Results untuk Query yang Sama
```javascript
const [cache, setCache] = useState({});

useEffect(() => {
  if (!queryDebounced) return;

  // Cek cache dulu
  if (cache[queryDebounced]) {
    setResults(cache[queryDebounced]);
    return;
  }

  const fetchResults = async () => {
    const response = await axios.get('/api/search', {
      params: { q: queryDebounced }
    });
    
    // Simpan ke cache
    setCache(prev => ({
      ...prev,
      [queryDebounced]: response.data
    }));
    
    setResults(response.data);
  };

  fetchResults();
}, [queryDebounced]);
```

## 📊 API Performance Metrics

### Tanpa Debounce
```
User ketik: "React" (5 karakter) dalam 1 detik
API Calls: 5x
- GET /search?q=R
- GET /search?q=Re
- GET /search?q=Rea
- GET /search?q=Reac
- GET /search?q=React
Bandwidth: ~250KB
Server load: HIGH ⚠️
```

### Dengan Debounce (500ms)
```
User ketik: "React" (5 karakter) dalam 1 detik
API Calls: 1x
- GET /search?q=React
Bandwidth: ~50KB
Server load: LOW ✅
Penghematan: 80% bandwidth! 🎉
```

### Dengan Debounce + AbortController
```
User ketik cepat: "JavaScriptReact" lalu delete jadi "React"
API Calls made: 3x (debounced)
- GET /search?q=JavaScript (CANCELED ❌)
- GET /search?q=JavaScriptReact (CANCELED ❌)
- GET /search?q=React (SUCCESS ✅)
Actual responses: 1x
Penghematan: 67% requests! 🚀
```

## 🐛 Common Mistakes dengan API

### ❌ Mistake: Tidak handle loading state
```javascript
// SALAH - User tidak tahu sedang loading
useEffect(() => {
  const fetch = async () => {
    const res = await axios.get('/api/search');
    setResults(res.data);
  };
  fetch();
}, [queryDebounced]);
```

### ✅ Fix:
```javascript
// BENAR - Ada loading indicator
useEffect(() => {
  const fetch = async () => {
    setLoading(true);
    const res = await axios.get('/api/search');
    setResults(res.data);
    setLoading(false);
  };
  fetch();
}, [queryDebounced]);
```

### ❌ Mistake: Tidak cancel request sebelumnya
```javascript
// SALAH - Race condition
useEffect(() => {
  axios.get('/api/search').then(res => setResults(res.data));
}, [queryDebounced]);
```

### ✅ Fix:
```javascript
// BENAR - Pakai AbortController
useEffect(() => {
  const controller = new AbortController();
  axios.get('/api/search', { signal: controller.signal })
    .then(res => setResults(res.data));
  return () => controller.abort();
}, [queryDebounced]);
```

---

**Happy coding! 🚀**