import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { toast } from "react-toastify";

/**
 * Sanitasi nama sheet agar sesuai dengan batasan Excel
 * @param {string} name - Nama sheet yang akan disanitasi
 * @param {number} maxLength - Panjang maksimal nama sheet (default: 31)
 * @returns {string} Nama sheet yang sudah disanitasi
 */
const sanitizeSheetName = (name, maxLength = 31) => {
  if (!name || typeof name !== "string") {
    return "Sheet1";
  }
  
  // Hapus karakter ilegal: \ / * ? : [ ]
  let sanitized = name.replace(/[\\/*?:[\]]/g, "_");
  
  // Batasi panjang nama sheet (Excel limit: 31 karakter)
  if (sanitized.length > maxLength) {
    sanitized = sanitized.substring(0, maxLength);
  }
  
  // Trim whitespace di awal dan akhir
  sanitized = sanitized.trim();
  
  // Jika kosong setelah sanitasi, gunakan default
  return sanitized || "Sheet1";
};

/**
 * Format nama file dengan menambahkan timestamp
 * @param {string} fileName - Nama file yang diinginkan
 * @returns {string} Nama file dengan ekstensi .xlsx
 */
const formatFileName = (fileName) => {
  if (!fileName || typeof fileName !== "string") {
    fileName = "Export";
  }
  
  // Hapus ekstensi .xlsx jika sudah ada
  fileName = fileName.replace(/\.xlsx$/i, "");
  
  // Hapus karakter ilegal untuk nama file
  fileName = fileName.replace(/[<>:"/\\|?*]/g, "_");
  
  return `${fileName}.xlsx`;
};

/**
 * Validasi struktur data multi-sheet
 * @param {any} data - Data yang akan divalidasi
 * @returns {boolean} True jika valid multi-sheet structure
 */
const isValidMultiSheetData = (data) => {
  return (
    Array.isArray(data) &&
    data.length > 0 &&
    data.every(
      (item) =>
        item &&
        typeof item === "object" &&
        typeof item.name === "string" &&
        Array.isArray(item.data)
    )
  );
};

/**
 * Konfigurasi default untuk export Excel
 */
const DEFAULT_CONFIG = {
  fileName: `Export_${new Date().toISOString().split("T")[0]}`,
  sheetName: "Data",
  dateFormat: "yyyy-mm-dd hh:mm:ss",
  autoClose: 1000,
  includeTimestamp: false,
  columnWidths: null, // Array of widths atau null untuk auto
};

/**
 * Mengekspor data ke file Excel dengan dukungan single-sheet dan multi-sheet
 * 
 * @param {Array|Array<{name: string, data: Array}>} inputData - Data untuk diekspor
 *   - Single-sheet: Array of objects
 *   - Multi-sheet: Array of {name: string, data: Array}
 * 
 * @param {Object} options - Opsi konfigurasi
 * @param {string} [options.fileName] - Nama file output (tanpa ekstensi)
 * @param {string} [options.sheetName] - Nama sheet untuk mode single-sheet
 * @param {string} [options.dateFormat] - Format tanggal Excel
 * @param {number} [options.autoClose] - Durasi toast notification (ms)
 * @param {boolean} [options.includeTimestamp] - Tambahkan timestamp ke nama file
 * @param {Array<number>} [options.columnWidths] - Array lebar kolom custom
 * 
 * @returns {Promise<boolean>} Promise yang resolve true jika berhasil
 * 
 * @example
 * // Single sheet
 * exportToExcel(dataArray, { fileName: "Report", sheetName: "Sales" });
 * 
 * @example
 * // Multi sheet
 * exportToExcel([
 *   { name: "Sheet1", data: data1 },
 *   { name: "Sheet2", data: data2 }
 * ], { fileName: "MultiReport" });
 */
export default async function exportToExcel(inputData, options = {}) {
  // Merge options dengan default config
  const config = { ...DEFAULT_CONFIG, ...options };

  // Validasi input data
  if (!inputData || (Array.isArray(inputData) && inputData.length === 0)) {
    toast.error("Tidak ada data untuk diekspor!", {
      autoClose: config.autoClose,
    });
    return false;
  }

  try {
    const workbook = XLSX.utils.book_new();
    const isMultiSheet = isValidMultiSheetData(inputData);

    if (isMultiSheet) {
      // Multi-sheet mode
      const sheetNames = new Set();
      
      inputData.forEach(({ name, data }, index) => {
        if (!Array.isArray(data) || data.length === 0) {
          console.warn(`Sheet "${name}" tidak memiliki data, dilewati.`);
          return;
        }

        let safeName = sanitizeSheetName(name);
        
        // Cek duplikasi nama sheet
        if (sheetNames.has(safeName)) {
          safeName = `${safeName}_${index + 1}`;
        }
        sheetNames.add(safeName);

        const ws = XLSX.utils.json_to_sheet(data, {
          cellDates: true,
          dateNF: config.dateFormat,
        });

        // Terapkan lebar kolom jika disediakan
        if (config.columnWidths && Array.isArray(config.columnWidths)) {
          ws["!cols"] = config.columnWidths.map((width) => ({ wch: width }));
        }

        XLSX.utils.book_append_sheet(workbook, ws, safeName);
      });

      // Validasi apakah ada sheet yang berhasil ditambahkan
      if (workbook.SheetNames.length === 0) {
        toast.error("Tidak ada sheet dengan data valid!", {
          autoClose: config.autoClose,
        });
        return false;
      }
    } else {
      // Single-sheet mode
      if (!Array.isArray(inputData)) {
        toast.error("Format data tidak valid!", {
          autoClose: config.autoClose,
        });
        return false;
      }

      const safeSheetName = sanitizeSheetName(config.sheetName);
      const ws = XLSX.utils.json_to_sheet(inputData, {
        cellDates: true,
        dateNF: config.dateFormat,
      });

      // Terapkan lebar kolom jika disediakan
      if (config.columnWidths && Array.isArray(config.columnWidths)) {
        ws["!cols"] = config.columnWidths.map((width) => ({ wch: width }));
      }

      XLSX.utils.book_append_sheet(workbook, ws, safeSheetName);
    }

    // Generate nama file
    let finalFileName = config.fileName;
    if (config.includeTimestamp) {
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      finalFileName = `${finalFileName}_${timestamp}`;
    }
    finalFileName = formatFileName(finalFileName);

    // Convert ke buffer dan simpan
    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
      cellDates: true,
    });

    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(blob, finalFileName);

    toast.success(
      `File Excel "${finalFileName}" berhasil dibuat!`,
      { autoClose: config.autoClose }
    );

    return true;
  } catch (error) {
    console.error("Gagal ekspor Excel:", error);
    toast.error(
      `Gagal membuat file Excel: ${error.message}`,
      { autoClose: config.autoClose }
    );
    return false;
  }
}

/**
 * Utility: Export data dengan template/header custom
 * @param {Array} data - Data yang akan diekspor
 * @param {Array} headers - Array header custom [{key: 'id', label: 'ID'}]
 * @param {Object} options - Opsi export
 * @returns {Promise<boolean>}
 */
export async function exportWithCustomHeaders(data, headers, options = {}) {
  if (!Array.isArray(data) || !Array.isArray(headers)) {
    toast.error("Data atau headers tidak valid!");
    return false;
  }

  // Transform data sesuai dengan headers
  const transformedData = data.map((row) => {
    const newRow = {};
    headers.forEach(({ key, label }) => {
      newRow[label] = row[key] !== undefined ? row[key] : "";
    });
    return newRow;
  });

  return exportToExcel(transformedData, options);
}

/**
 * Utility: Export dengan styling sederhana (bold header)
 * Note: Styling terbatas di XLSX, untuk styling kompleks gunakan library lain
 */
export async function exportWithStyling(inputData, options = {}) {
  // Implementasi dasar, bisa dikembangkan lebih lanjut
  return exportToExcel(inputData, options);
}