import {
  Chart as ChartJS,
  LineElement,
  LineController,
  BarElement,
  BarController,
  ArcElement,
  DoughnutController,
  PieController,
  RadarController,
  PolarAreaController,
  BubbleController,
  ScatterController,
  CategoryScale,
  LinearScale,
  LogarithmicScale,
  RadialLinearScale,
  TimeScale,
  TimeSeriesScale,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  SubTitle,
} from "chart.js";
import { useEffect, useCallback, useRef } from "react";

/**
 * Preset konfigurasi untuk berbagai jenis chart
 */
const CHART_PRESETS = {
  line: {
    element: LineElement,
    controller: LineController,
    scales: [CategoryScale, LinearScale],
    plugins: [PointElement, Title, Tooltip, Legend, Filler],
  },
  bar: {
    element: BarElement,
    controller: BarController,
    scales: [CategoryScale, LinearScale],
    plugins: [Title, Tooltip, Legend],
  },
  pie: {
    element: ArcElement,
    controller: PieController,
    scales: [],
    plugins: [Title, Tooltip, Legend],
  },
  doughnut: {
    element: ArcElement,
    controller: DoughnutController,
    scales: [],
    plugins: [Title, Tooltip, Legend],
  },
  radar: {
    element: LineElement,
    controller: RadarController,
    scales: [RadialLinearScale],
    plugins: [PointElement, Title, Tooltip, Legend, Filler],
  },
  polarArea: {
    element: ArcElement,
    controller: PolarAreaController,
    scales: [RadialLinearScale],
    plugins: [Title, Tooltip, Legend],
  },
  bubble: {
    element: PointElement,
    controller: BubbleController,
    scales: [LinearScale],
    plugins: [Title, Tooltip, Legend],
  },
  scatter: {
    element: PointElement,
    controller: ScatterController,
    scales: [LinearScale],
    plugins: [Title, Tooltip, Legend],
  },
};

/**
 * Registrasi Chart.js dengan preset atau custom configuration
 *
 * @param {Object} options - Opsi konfigurasi
 * @param {string} [options.preset] - Preset chart type ('line', 'bar', 'pie', dll)
 * @param {Array} [options.elements] - Custom chart elements
 * @param {Array} [options.controllers] - Custom chart controllers
 * @param {Array} [options.scales] - Custom scales
 * @param {Array} [options.plugins] - Custom plugins
 * @param {boolean} [options.includeTimeScales=false] - Include time scales
 * @param {boolean} [options.includeAllScales=false] - Include all scale types
 * @returns {void}
 *
 * @example
 * // Menggunakan preset
 * ChartjsRegister({ preset: 'line' });
 * ChartjsRegister({ preset: 'bar' });
 *
 * @example
 * // Custom registration
 * ChartjsRegister({
 *   elements: [BarElement],
 *   controllers: [BarController],
 *   scales: [CategoryScale, LinearScale]
 * });
 *
 * @example
 * // Multiple chart types
 * ChartjsRegister({ preset: ['line', 'bar'] });
 *
 * @example
 * // Include time scales untuk time-series data
 * ChartjsRegister({ preset: 'line', includeTimeScales: true });
 */
export const ChartjsRegister = (options = {}) => {
  // Backward compatibility: jika dipanggil dengan parameter lama
  if (typeof options === "function" || options?.prototype) {
    const [element, controller] = arguments;
    return ChartJS.register(
      element || LineElement,
      controller || LineController,
      CategoryScale,
      LinearScale,
      PointElement,
      Title,
      Tooltip,
      Legend
    );
  }

  const {
    preset,
    elements = [],
    controllers = [],
    scales = [],
    plugins = [],
    includeTimeScales = false,
    includeAllScales = false,
  } = options;

  const componentsToRegister = new Set();

  // Handle preset(s)
  if (preset) {
    const presets = Array.isArray(preset) ? preset : [preset];

    presets.forEach((presetName) => {
      const config = CHART_PRESETS[presetName];

      if (!config) {
        console.warn(`[ChartjsRegister] Unknown preset: "${presetName}"`);
        return;
      }

      // Add preset components
      if (config.element) componentsToRegister.add(config.element);
      if (config.controller) componentsToRegister.add(config.controller);
      config.scales?.forEach((scale) => componentsToRegister.add(scale));
      config.plugins?.forEach((plugin) => componentsToRegister.add(plugin));
    });
  }

  // Add custom components
  [...elements, ...controllers, ...scales, ...plugins].forEach((component) => {
    if (component) componentsToRegister.add(component);
  });

  // Add time scales if requested
  if (includeTimeScales) {
    componentsToRegister.add(TimeScale);
    componentsToRegister.add(TimeSeriesScale);
  }

  // Add all scales if requested
  if (includeAllScales) {
    componentsToRegister.add(CategoryScale);
    componentsToRegister.add(LinearScale);
    componentsToRegister.add(LogarithmicScale);
    componentsToRegister.add(RadialLinearScale);
    componentsToRegister.add(TimeScale);
    componentsToRegister.add(TimeSeriesScale);
  }

  // Always include essential plugins
  componentsToRegister.add(Title);
  componentsToRegister.add(Tooltip);
  componentsToRegister.add(Legend);
  componentsToRegister.add(SubTitle);

  // Register all components
  if (componentsToRegister.size > 0) {
    ChartJS.register(...Array.from(componentsToRegister));
  }
};

/**
 * Tema warna preset untuk Chart.js
 */
export const CHART_THEMES = {
  light: {
    color: "#000000",
    borderColor: "rgba(0, 0, 0, 0.1)",
    gridColor: "rgba(0, 0, 0, 0.1)",
    backgroundColor: "#ffffff",
  },
  dark: {
    color: "#ffffff",
    borderColor: "rgba(255, 255, 255, 0.1)",
    gridColor: "rgba(255, 255, 255, 0.1)",
    backgroundColor: "#1a1a1a",
  },
  auto: null, // Will use system preference
};

/**
 * Hook untuk menyesuaikan tema Chart.js secara otomatis atau manual
 *
 * @param {Object|null} chartInstance - Referensi chart instance dari useRef
 * @param {Object} options - Opsi konfigurasi
 * @param {'auto'|'light'|'dark'|Object} [options.theme='auto'] - Tema yang digunakan
 * @param {boolean} [options.enableTransition=true] - Enable smooth transition saat ganti tema
 * @param {Function} [options.onThemeChange] - Callback saat tema berubah
 * @returns {Object} - { currentTheme, setTheme }
 *
 * @example
 * const chartRef = useRef(null);
 * const { currentTheme, setTheme } = useChartjsThemeAdjust(chartRef.current, {
 *   theme: 'auto',
 *   onThemeChange: (theme) => console.log('Theme changed:', theme)
 * });
 *
 * @example
 * // Custom theme
 * useChartjsThemeAdjust(chartRef.current, {
 *   theme: {
 *     color: '#ff0000',
 *     borderColor: 'rgba(255, 0, 0, 0.2)',
 *     gridColor: 'rgba(255, 0, 0, 0.1)',
 *   }
 * });
 */
export const useChartjsThemeAdjust = (chartInstance, options = {}) => {
  const {
    theme = "auto",
    enableTransition = true,
    onThemeChange,
  } = options;

  const currentThemeRef = useRef(null);

  const applyTheme = useCallback(
    (themeConfig) => {
      if (!themeConfig) return;

      // Apply theme to Chart.js defaults
      ChartJS.defaults.color = themeConfig.color;
      ChartJS.defaults.borderColor = themeConfig.borderColor;

      // Apply grid color if chart instance exists
      if (ChartJS.defaults.scale?.grid) {
        ChartJS.defaults.scale.grid.color = themeConfig.gridColor;
      }

      // Update chart instance if available
      if (chartInstance?.update) {
        const mode = enableTransition ? "default" : "none";
        chartInstance.update(mode);
      }

      currentThemeRef.current = themeConfig;

      // Trigger callback
      if (onThemeChange) {
        onThemeChange(themeConfig);
      }
    },
    [chartInstance, enableTransition, onThemeChange]
  );

  const setTheme = useCallback(
    (newTheme) => {
      if (typeof newTheme === "object" && newTheme !== null) {
        // Custom theme object
        applyTheme(newTheme);
      } else if (CHART_THEMES[newTheme]) {
        // Preset theme
        applyTheme(CHART_THEMES[newTheme]);
      }
    },
    [applyTheme]
  );

  useEffect(() => {
    // SSR safety check
    if (typeof window === "undefined") return;

    if (theme === "auto") {
      // Auto theme based on system preference
      const media = window.matchMedia("(prefers-color-scheme: dark)");

      const updateTheme = (e) => {
        const isDark = e?.matches ?? media.matches;
        const selectedTheme = isDark ? CHART_THEMES.dark : CHART_THEMES.light;
        applyTheme(selectedTheme);
      };

      // Initial theme
      updateTheme();

      // Listen for changes
      media.addEventListener("change", updateTheme);

      return () => {
        media.removeEventListener("change", updateTheme);
      };
    } else if (typeof theme === "string") {
      // Preset theme
      if (CHART_THEMES[theme]) {
        applyTheme(CHART_THEMES[theme]);
      } else {
        console.warn(`[useChartjsThemeAdjust] Unknown theme: "${theme}"`);
      }
    } else if (typeof theme === "object" && theme !== null) {
      // Custom theme object
      applyTheme(theme);
    }
  }, [theme, applyTheme]);

  return {
    currentTheme: currentThemeRef.current,
    setTheme,
  };
};

/**
 * Hook untuk mengelola responsive behavior chart
 *
 * @param {Object|null} chartInstance - Chart instance
 * @param {Object} options - Opsi konfigurasi
 * @param {boolean} [options.maintainAspectRatio=true] - Maintain aspect ratio
 * @param {number} [options.aspectRatio=2] - Aspect ratio (width/height)
 * @param {Function} [options.onResize] - Callback saat resize
 * @returns {void}
 *
 * @example
 * useChartjsResponsive(chartRef.current, {
 *   maintainAspectRatio: true,
 *   aspectRatio: 2,
 *   onResize: (width, height) => console.log(width, height)
 * });
 */
export const useChartjsResponsive = (chartInstance, options = {}) => {
  const {
    maintainAspectRatio = true,
    aspectRatio = 2,
    onResize,
  } = options;

  useEffect(() => {
    if (!chartInstance) return;

    // Apply responsive options
    if (chartInstance.options) {
      chartInstance.options.responsive = true;
      chartInstance.options.maintainAspectRatio = maintainAspectRatio;
      chartInstance.options.aspectRatio = aspectRatio;
      chartInstance.update("none");
    }

    // Setup resize observer
    if (onResize && typeof ResizeObserver !== "undefined") {
      const canvas = chartInstance.canvas;
      if (!canvas) return;

      const resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          onResize(width, height);
        }
      });

      resizeObserver.observe(canvas);

      return () => {
        resizeObserver.disconnect();
      };
    }
  }, [chartInstance, maintainAspectRatio, aspectRatio, onResize]);
};

/**
 * Utility untuk generate warna chart secara otomatis
 *
 * @param {number} count - Jumlah warna yang dibutuhkan
 * @param {Object} options - Opsi konfigurasi
 * @param {number} [options.opacity=1] - Opacity warna (0-1)
 * @param {'vibrant'|'pastel'|'monochrome'} [options.palette='vibrant'] - Palette warna
 * @returns {string[]} Array of color strings
 *
 * @example
 * const colors = generateChartColors(5, { palette: 'vibrant', opacity: 0.8 });
 * // ['rgba(255, 99, 132, 0.8)', 'rgba(54, 162, 235, 0.8)', ...]
 */
export const generateChartColors = (count, options = {}) => {
  const { opacity = 1, palette = "vibrant" } = options;

  const palettes = {
    vibrant: [
      [255, 99, 132],   // Red
      [54, 162, 235],   // Blue
      [255, 206, 86],   // Yellow
      [75, 192, 192],   // Teal
      [153, 102, 255],  // Purple
      [255, 159, 64],   // Orange
      [199, 199, 199],  // Gray
      [83, 102, 255],   // Indigo
      [255, 99, 255],   // Pink
      [99, 255, 132],   // Green
    ],
    pastel: [
      [255, 179, 186],  // Pastel Red
      [186, 225, 255],  // Pastel Blue
      [255, 241, 186],  // Pastel Yellow
      [186, 255, 201],  // Pastel Green
      [229, 204, 255],  // Pastel Purple
      [255, 223, 186],  // Pastel Orange
    ],
    monochrome: [
      [0, 0, 0],        // Black
      [51, 51, 51],     // Dark Gray
      [102, 102, 102],  // Gray
      [153, 153, 153],  // Light Gray
      [204, 204, 204],  // Lighter Gray
      [255, 255, 255],  // White
    ],
  };

  const selectedPalette = palettes[palette] || palettes.vibrant;
  const colors = [];

  for (let i = 0; i < count; i++) {
    const colorIndex = i % selectedPalette.length;
    const [r, g, b] = selectedPalette[colorIndex];
    colors.push(`rgba(${r}, ${g}, ${b}, ${opacity})`);
  }

  return colors;
};

/**
 * Utility untuk membuat dataset Chart.js yang siap pakai
 *
 * @param {Array} data - Data array
 * @param {Object} options - Opsi konfigurasi
 * @param {string} [options.label='Dataset'] - Label dataset
 * @param {string|string[]} [options.backgroundColor] - Background color
 * @param {string|string[]} [options.borderColor] - Border color
 * @param {number} [options.borderWidth=2] - Border width
 * @param {boolean} [options.fill=false] - Fill area under line
 * @param {string} [options.tension=0] - Line tension (0 = straight, 0.4 = curved)
 * @returns {Object} Chart.js dataset object
 *
 * @example
 * const dataset = createChartDataset([1, 2, 3, 4, 5], {
 *   label: 'Sales',
 *   backgroundColor: 'rgba(75, 192, 192, 0.2)',
 *   borderColor: 'rgba(75, 192, 192, 1)',
 *   fill: true
 * });
 */
export const createChartDataset = (data, options = {}) => {
  const {
    label = "Dataset",
    backgroundColor = "rgba(75, 192, 192, 0.2)",
    borderColor = "rgba(75, 192, 192, 1)",
    borderWidth = 2,
    fill = false,
    tension = 0,
  } = options;

  return {
    label,
    data,
    backgroundColor,
    borderColor,
    borderWidth,
    fill,
    tension,
  };
};

/**
 * Default export untuk backward compatibility
 */
export default {
  ChartjsRegister,
  useChartjsThemeAdjust,
  useChartjsResponsive,
  generateChartColors,
  createChartDataset,
  CHART_THEMES,
  CHART_PRESETS,
};