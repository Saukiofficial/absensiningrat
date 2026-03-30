import { useEffect, useState, useRef } from 'react';
import axios from 'axios';

/**
 * Komponen ini bekerja secara invisible (background listener).
 * Alat RFID Reader biasanya bekerja sebagai Keyboard Emulator (HID).
 * Dia mengetikkan ID kartu lalu menekan ENTER secara otomatis.
 */
export default function RfidScanner({ onScanSuccess, onScanError }) {
    const [buffer, setBuffer] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);

    // Gunakan ref untuk buffer agar bisa diakses di dalam event listener tanpa dependensi state
    const bufferRef = useRef('');

    // Timeout untuk mereset buffer jika input terlalu lama (mencegah input manual keyboard)
    const timeoutRef = useRef(null);

    useEffect(() => {
        const handleKeyDown = (e) => {
            // Abaikan jika user sedang mengetik di input field lain (misal form search)
            if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

            // Jika tombol ENTER ditekan, kirim data
            if (e.key === 'Enter') {
                if (bufferRef.current.length > 3) { // Minimal panjang karakter RFID valid
                    processRfid(bufferRef.current);
                }
                bufferRef.current = ''; // Reset buffer
                setBuffer('');
            } else {
                // Tambahkan karakter ke buffer (hanya alphanumeric)
                if (/^[a-zA-Z0-9]$/.test(e.key)) {
                    bufferRef.current += e.key;
                    setBuffer(bufferRef.current);

                    // Reset buffer otomatis jika tidak ada input lanjut dalam 500ms
                    // (RFID reader inputnya sangat cepat, <50ms antar karakter)
                    clearTimeout(timeoutRef.current);
                    timeoutRef.current = setTimeout(() => {
                        bufferRef.current = '';
                        setBuffer('');
                    }, 500);
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        // Cleanup function
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            clearTimeout(timeoutRef.current);
        };
    }, []);

    const processRfid = async (rfidCode) => {
        if (isProcessing) return;
        setIsProcessing(true);

        try {
            console.log("Sending RFID:", rfidCode);

            // Hit ke Backend Endpoint
            const response = await axios.post('/attendance/tap', {
                rfid_code: rfidCode
            });

            // Callback sukses ke parent component untuk menampilkan notifikasi/suara
            if (onScanSuccess) {
                onScanSuccess(response.data);
            }

        } catch (error) {
            console.error("Scan Error:", error);
            if (onScanError) {
                onScanError(error.response?.data || { message: 'Terjadi kesalahan sistem' });
            }
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="hidden">
            {/* Komponen ini invisible, hanya logic listener */}
            Debug Buffer: {buffer}
        </div>
    );
}
