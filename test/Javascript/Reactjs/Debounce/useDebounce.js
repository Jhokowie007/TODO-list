// useDebounce.js
import { useState, useEffect } from 'react';

/**
 * Hook yang memberikan nilai setelah jeda waktu tertentu,
 * memastikan fungsi dipanggil hanya setelah user berhenti mengetik.
 * @param {string} value Nilai yang ingin di-debounce (nilai lokal input)
 * @param {number} delay Waktu tunda dalam milidetik (def. 500)
 * @returns {string} Nilai yang sudah di-debounce
 */
export default function useDebounce(value, delay = 500) {
    const [debouncedValue, setDebouncedValue] = useState(value);
    
    delay = isNaN(parseInt(delay)) ? 500 : delay

    useEffect(() => {
        // Set timer
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        // Cleanup: Hapus timer jika value berubah atau unmount
        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
}