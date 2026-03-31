# Chart.js Utilities Library

Library utilitas React untuk mempermudah penggunaan Chart.js dengan dukungan tema otomatis, preset chart, dan helper functions.

## 📋 Daftar Isi

- [Instalasi](#instalasi)
- [Fitur](#fitur)
- [Quick Start](#quick-start)
- [API Reference](#api-reference)
  - [ChartjsRegister](#chartjsregister)
  - [useChartjsThemeAdjust](#usechartjsthemeadjust)
  - [useChartjsResponsive](#usechartjsresponsive)
  - [generateChartColors](#generatechartcolors)
  - [createChartDataset](#createchartdataset)
- [Contoh Penggunaan](#contoh-penggunaan)
- [Troubleshooting](#troubleshooting)
- [Changelog](#changelog)

---

## 🚀 Instalasi

```bash
npm install chart.js react-chartjs-2
```

Atau dengan yarn:

```bash
yarn add chart.js react-chartjs-2
```

## 📦 Dependencies

Library ini membutuhkan:

- **`chart.js`** (v4.5+) - Library charting utama
  - ✅ Install dari NPM: `npm install chart.js`
  
- **`react-chartjs-2`** (v5.3+) - React wrapper untuk Chart.js
  - ✅ Install dari NPM: `npm install react-chartjs-2`

- **React** 18+ dengan Hooks support

### Versi yang Direkomendasikan

```json
{
  "dependencies": {
    "chart.js": "^4.5.1",
    "react-chartjs-2": "^5.3.1",
    "react": "^19.2.1"
  }
}
```

---

## ✨ Fitur

### Improvements dari Versi Sebelumnya

✅ **Preset Chart Types**
- Registrasi mudah dengan preset: `line`, `bar`, `pie`, `doughnut`, `radar`, `polarArea`, `bubble`, `scatter`
- Support multiple chart types sekaligus
- Auto-register dependencies yang dibutuhkan

✅ **Enhanced Theme Management**
- Auto theme berdasarkan system preference
- Manual theme switching (light/dark)
- Custom theme support
- Smooth transitions saat ganti tema

✅ **Responsive Utilities**
- Auto-responsive behavior
- Custom aspect ratio
- Resize callbacks
- ResizeObserver integration

✅ **Helper Functions**
- Auto color generation dengan multiple palettes
- Dataset creator dengan sensible defaults
- Type-safe configurations

✅ **Backward Compatibility**
- Tetap support API lama untuk migration yang smooth
- No breaking changes untuk existing code

---

## 🚀 Quick Start

### Basic Line Chart dengan Auto Theme

```javascript
import { useRef, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import { ChartjsRegister, useChartjsThemeAdjust } from './chartjs-utils';

// Register chart type
ChartjsRegister({ preset: 'line' });

function MyChart() {
  const chartRef = useRef(null);
  
  // Auto theme adjustment
  useChartjsThemeAdjust(chartRef.current, { theme: 'auto' });

  const data = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
    datasets: [{
      label: 'Sales',
      data: [65, 59, 80, 81, 56],
      borderColor: 'rgb(75, 192, 192)',
      tension: 0.1
    }]
  };

  return <Line ref={chartRef} data={data} />;
}
```

### Multiple Chart Types

```javascript
// Register beberapa chart sekaligus
ChartjsRegister({ preset: ['line', 'bar', 'pie'] });

// Atau manual
ChartjsRegister({
  preset: 'line',
  includeTimeScales: true // Untuk time-series data
});
```

---

## 📚 API Reference

### `ChartjsRegister(options)`

Registrasi Chart.js components dengan preset atau custom configuration.

#### Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `options.preset` | `string \| string[]` | - | Chart preset ('line', 'bar', 'pie', dll) |
| `options.elements` | `Array` | `[]` | Custom chart elements |
| `options.controllers` | `Array` | `[]` | Custom chart controllers |
| `options.scales` | `Array` | `[]` | Custom scales |
| `options.plugins` | `Array` | `[]` | Custom plugins |
| `options.includeTimeScales` | `boolean` | `false` | Include time scales |
| `options.includeAllScales` | `boolean` | `false` | Include all scale types |

#### Available Presets

| Preset | Description | Use Case |
|--------|-------------|----------|
| `line` | Line chart | Trends, time-series |
| `bar` | Bar chart | Comparisons, categories |
| `pie` | Pie chart | Proportions, percentages |
| `doughnut` | Doughnut chart | Proportions with center space |
| `radar` | Radar chart | Multi-dimensional data |
| `polarArea` | Polar area chart | Circular data visualization |
| `bubble` | Bubble chart | 3D data (x, y, size) |
| `scatter` | Scatter plot | Correlation, distribution |

#### Examples

```javascript
// Single preset
ChartjsRegister({ preset: 'line' });

// Multiple presets
ChartjsRegister({ preset: ['line', 'bar', 'pie'] });

// With time scales
ChartjsRegister({ 
  preset: 'line', 
  includeTimeScales: true 
});

// Custom registration
ChartjsRegister({
  elements: [BarElement],
  controllers: [BarController],
  scales: [CategoryScale, LinearScale]
});

// Backward compatible (deprecated)
ChartjsRegister(LineElement, LineController);
```

---

### `useChartjsThemeAdjust(chartInstance, options)`

Hook untuk mengatur tema chart secara otomatis atau manual.

#### Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `chartInstance` | `Object \| null` | - | Chart instance dari useRef |
| `options.theme` | `'auto' \| 'light' \| 'dark' \| Object` | `'auto'` | Tema yang digunakan |
| `options.enableTransition` | `boolean` | `true` | Enable smooth transition |
| `options.onThemeChange` | `Function` | - | Callback saat tema berubah |

#### Return Value

```typescript
{
  currentTheme: Object,  // Current theme config
  setTheme: Function     // Function to change theme
}
```

#### Theme Object Structure

```javascript
{
  color: string,           // Text color
  borderColor: string,     // Border color
  gridColor: string,       // Grid line color
  backgroundColor: string  // Background color
}
```

#### Examples

```javascript
// Auto theme (system preference)
const { currentTheme, setTheme } = useChartjsThemeAdjust(chartRef.current, {
  theme: 'auto'
});

// Manual theme
useChartjsThemeAdjust(chartRef.current, {
  theme: 'dark',
  enableTransition: true
});

// Custom theme
useChartjsThemeAdjust(chartRef.current, {
  theme: {
    color: '#ff0000',
    borderColor: 'rgba(255, 0, 0, 0.2)',
    gridColor: 'rgba(255, 0, 0, 0.1)',
    backgroundColor: '#ffffff'
  }
});

// With callback
useChartjsThemeAdjust(chartRef.current, {
  theme: 'auto',
  onThemeChange: (theme) => {
    console.log('Theme changed:', theme);
  }
});

// Dynamic theme switching
function MyChart() {
  const chartRef = useRef(null);
  const { setTheme } = useChartjsThemeAdjust(chartRef.current);

  return (
    <>
      <button onClick={() => setTheme('light')}>Light</button>
      <button onClick={() => setTheme('dark')}>Dark</button>
      <Line ref={chartRef} data={data} />
    </>
  );
}
```

---

### `useChartjsResponsive(chartInstance, options)`

Hook untuk mengelola responsive behavior chart.

#### Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `chartInstance` | `Object \| null` | - | Chart instance |
| `options.maintainAspectRatio` | `boolean` | `true` | Maintain aspect ratio |
| `options.aspectRatio` | `number` | `2` | Aspect ratio (width/height) |
| `options.onResize` | `Function` | - | Callback saat resize |

#### Example

```javascript
useChartjsResponsive(chartRef.current, {
  maintainAspectRatio: true,
  aspectRatio: 2,
  onResize: (width, height) => {
    console.log(`Chart resized: ${width}x${height}`);
  }
});
```

---

### `generateChartColors(count, options)`

Generate array warna untuk chart secara otomatis.

#### Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `count` | `number` | - | Jumlah warna yang dibutuhkan |
| `options.opacity` | `number` | `1` | Opacity warna (0-1) |
| `options.palette` | `'vibrant' \| 'pastel' \| 'monochrome'` | `'vibrant'` | Palette warna |

#### Return Value

`string[]` - Array of RGBA color strings

#### Examples

```javascript
// Generate 5 vibrant colors
const colors = generateChartColors(5);
// ['rgba(255, 99, 132, 1)', 'rgba(54, 162, 235, 1)', ...]

// Pastel colors dengan opacity
const pastelColors = generateChartColors(5, {
  palette: 'pastel',
  opacity: 0.6
});

// Monochrome colors
const grayColors = generateChartColors(5, {
  palette: 'monochrome'
});
```

---

### `createChartDataset(data, options)`

Buat dataset Chart.js dengan konfigurasi yang sensible.

#### Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `data` | `Array` | - | Data array |
| `options.label` | `string` | `'Dataset'` | Dataset label |
| `options.backgroundColor` | `string \| string[]` | - | Background color |
| `options.borderColor` | `string \| string[]` | - | Border color |
| `options.borderWidth` | `number` | `2` | Border width |
| `options.fill` | `boolean` | `false` | Fill area under line |
| `options.tension` | `number` | `0` | Line tension (0-1) |

#### Return Value

`Object` - Chart.js dataset object

#### Example

```javascript
const dataset = createChartDataset([10, 20, 30, 40, 50], {
  label: 'Sales 2024',
  backgroundColor: 'rgba(75, 192, 192, 0.2)',
  borderColor: 'rgba(75, 192, 192, 1)',
  fill: true,
  tension: 0.4
});

// Use in chart
const chartData = {
  labels: ['Q1', 'Q2', 'Q3', 'Q4'],
  datasets: [dataset]
};
```

---

## 💡 Contoh Penggunaan Lengkap

### 1. Multi-Chart Dashboard dengan Auto Theme

```javascript
import { useRef } from 'react';
import { Line, Bar, Pie } from 'react-chartjs-2';
import { 
  ChartjsRegister, 
  useChartjsThemeAdjust,
  generateChartColors,
  createChartDataset
} from './chartjs-utils';

// Register semua chart types yang dibutuhkan
ChartjsRegister({ preset: ['line', 'bar', 'pie'] });

function Dashboard() {
  const lineRef = useRef(null);
  const barRef = useRef(null);
  const pieRef = useRef(null);

  // Apply auto theme ke semua charts
  useChartjsThemeAdjust(lineRef.current, { theme: 'auto' });
  useChartjsThemeAdjust(barRef.current, { theme: 'auto' });
  useChartjsThemeAdjust(pieRef.current, { theme: 'auto' });

  const lineData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
    datasets: [
      createChartDataset([65, 59, 80, 81, 56], {
        label: 'Revenue',
        borderColor: 'rgb(75, 192, 192)',
        fill: true,
        tension: 0.4
      })
    ]
  };

  const barColors = generateChartColors(5, { opacity: 0.6 });
  const barData = {
    labels: ['Product A', 'Product B', 'Product C', 'Product D', 'Product E'],
    datasets: [{
      label: 'Sales',
      data: [12, 19, 3, 5, 2],
      backgroundColor: barColors
    }]
  };

  const pieData = {
    labels: ['Red', 'Blue', 'Yellow'],
    datasets: [{
      data: [300, 50, 100],
      backgroundColor: generateChartColors(3, { palette: 'vibrant' })
    }]
  };

  return (
    <div className="dashboard">
      <Line ref={lineRef} data={lineData} />
      <Bar ref={barRef} data={barData} />
      <Pie ref={pieRef} data={pieData} />
    </div>
  );
}
```

### 2. Time-Series Chart dengan Custom Theme

```javascript
import { useRef, useState } from 'react';
import { Line } from 'react-chartjs-2';
import { 
  ChartjsRegister, 
  useChartjsThemeAdjust 
} from './chartjs-utils';

// Register dengan time scales
ChartjsRegister({ 
  preset: 'line', 
  includeTimeScales: true 
});

function TimeSeriesChart() {
  const chartRef = useRef(null);
  const [currentThemeMode, setCurrentThemeMode] = useState('auto');

  const { currentTheme, setTheme } = useChartjsThemeAdjust(chartRef.current, {
    theme: currentThemeMode,
    onThemeChange: (theme) => {
      console.log('Active theme:', theme);
    }
  });

  const data = {
    labels: [
      new Date('2024-01-01'),
      new Date('2024-02-01'),
      new Date('2024-03-01'),
      new Date('2024-04-01'),
    ],
    datasets: [{
      label: 'Stock Price',
      data: [100, 120, 115, 134],
      borderColor: 'rgb(255, 99, 132)',
      tension: 0.1
    }]
  };

  const options = {
    scales: {
      x: {
        type: 'time',
        time: {
          unit: 'month'
        }
      }
    }
  };

  return (
    <div>
      <div className="theme-switcher">
        <button onClick={() => { setCurrentThemeMode('light'); setTheme('light'); }}>
          Light
        </button>
        <button onClick={() => { setCurrentThemeMode('dark'); setTheme('dark'); }}>
          Dark
        </button>
        <button onClick={() => { setCurrentThemeMode('auto'); setTheme('auto'); }}>
          Auto
        </button>
      </div>
      <Line ref={chartRef} data={data} options={options} />
    </div>
  );
}
```

### 3. Responsive Chart dengan Resize Callback

```javascript
import { useRef, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { 
  ChartjsRegister, 
  useChartjsThemeAdjust,
  useChartjsResponsive 
} from './chartjs-utils';

ChartjsRegister({ preset: 'bar' });

function ResponsiveChart() {
  const chartRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useChartjsThemeAdjust(chartRef.current, { theme: 'auto' });
  
  useChartjsResponsive(chartRef.current, {
    maintainAspectRatio: true,
    aspectRatio: 2,
    onResize: (width, height) => {
      setDimensions({ width, height });
    }
  });

  const data = {
    labels: ['A', 'B', 'C', 'D', 'E'],
    datasets: [{
      label: 'Dataset',
      data: [12, 19, 3, 5, 2],
      backgroundColor: 'rgba(75, 192, 192, 0.6)'
    }]
  };

  return (
    <div>
      <p>Chart size: {dimensions.width}px × {dimensions.height}px</p>
      <Bar ref={chartRef} data={data} />
    </div>
  );
}
```

### 4. Dynamic Dataset dengan Color Generation

```javascript
import { useRef, useState } from 'react';
import { Line } from 'react-chartjs-2';
import { 
  ChartjsRegister, 
  useChartjsThemeAdjust,
  generateChartColors,
  createChartDataset 
} from './chartjs-utils';

ChartjsRegister({ preset: 'line' });

function DynamicChart() {
  const chartRef = useRef(null);
  const [datasets, setDatasets] = useState([]);

  useChartjsThemeAdjust(chartRef.current, { theme: 'auto' });

  const addDataset = () => {
    const randomData = Array.from({ length: 5 }, () => 
      Math.floor(Math.random() * 100)
    );
    
    const colors = generateChartColors(1, { 
      palette: 'vibrant', 
      opacity: 0.8 
    });

    const newDataset = createChartDataset(randomData, {
      label: `Dataset ${datasets.length + 1}`,
      borderColor: colors[0],
      backgroundColor: colors[0].replace('0.8', '0.2'),
      tension: 0.4,
      fill: true
    });

    setDatasets([...datasets, newDataset]);
  };

  const chartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
    datasets: datasets
  };

  return (
    <div>
      <button onClick={addDataset}>Add Random Dataset</button>
      <button onClick={() => setDatasets([])}>Clear All</button>
      <Line ref={chartRef} data={chartData} />
    </div>
  );
}
```

---

## 🔧 Troubleshooting

### 1. Chart Tidak Muncul

**Masalah**: Canvas kosong atau chart tidak render.

**Solusi**:
1. Pastikan Chart.js sudah diregister:
   ```javascript
   ChartjsRegister({ preset: 'line' });
   ```

2. Pastikan data struktur benar:
   ```javascript
   const data = {
     labels: ['A', 'B', 'C'],
     datasets: [{
       data: [1, 2, 3]
     }]
   };
   ```

3. Check console untuk error messages

### 2. Theme Tidak Berubah

**Masalah**: Auto theme tidak berfungsi saat ganti dark/light mode.

**Solusi**:
- Pastikan `chartRef.current` tidak null
- Pastikan hook dipanggil setelah chart mounted:
  ```javascript
  useEffect(() => {
    if (chartRef.current) {
      useChartjsThemeAdjust(chartRef.current, { theme: 'auto' });
    }
  }, [chartRef.current]);
  ```

### 3. Error: "Canvas is already in use"

**Masalah**: Multiple chart instances di satu canvas.

**Solusi**:
- Destroy chart lama sebelum create baru:
  ```javascript
  useEffect(() => {
    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
      }
    };
  }, []);
  ```

### 4. Performance Issues dengan Banyak Chart

**Masalah**: Aplikasi lambat dengan banyak chart.

**Solusi**:
1. Disable animasi:
   ```javascript
   const options = {
     animation: false
   };
   ```

2. Gunakan `update('none')` untuk skip animation
3. Lazy load charts yang tidak visible
4. Reduce data points jika memungkinkan

### 5. Time Scale Tidak Bekerja

**Masalah**: X-axis tidak menampilkan tanggal dengan benar.

**Solusi**:
```javascript
// Install date adapter
npm install chartjs-adapter-date-fns date-fns

// Register dengan time scales
ChartjsRegister({ 
  preset: 'line', 
  includeTimeScales: true 
});

// Import adapter
import 'chartjs-adapter-date-fns';
```

### 6. Colors Tidak Konsisten

**Masalah**: Warna berubah setiap render.

**Solusi**:
```javascript
// Generate colors sekali dengan useMemo
const colors = useMemo(() => 
  generateChartColors(5, { palette: 'vibrant' }), 
  []
);
```

---

## 📝 Changelog

### Version 2.0.0 (Current - January 2026)

**✨ New Features**
- Preset chart registration untuk 8 chart types
- Multiple preset support sekaligus
- Enhanced theme management dengan custom themes
- Responsive utilities dengan ResizeObserver
- Color generation dengan 3 palette options
- Dataset creator helper
- Time scales auto-inclusion
- Theme change callbacks

**🔧 Improvements**
- Better TypeScript-like param validation
- SSR-safe checks untuk window/document
- Smooth theme transitions
- Memory leak prevention di cleanup
- Better error messages & warnings
- Performance optimization untuk theme updates

**🔄 API Changes**
- `ChartjsRegister` now accepts options object (backward compatible)
- `useChartjsThemeAdjust` returns `{ currentTheme, setTheme }`
- Added `CHART_THEMES` constant export
- Added `CHART_PRESETS` constant export

**⚠️ Breaking Changes**
- None - fully backward compatible

### Version 1.0.0 (Legacy)

- Initial release
- Basic chart registration
- Basic auto theme adjustment
- System dark mode detection

---

## 📄 License

MIT License - Silakan gunakan untuk proyek pribadi maupun komersial.

## 🤝 Contributing

Kontribusi sangat diterima! Silakan buat issue atau pull request di repository ini.

## 📮 Support

Jika ada pertanyaan atau masalah, silakan buat issue di repository atau hubungi maintainer.

---

**Made with ❤️ for Indonesian Developers**