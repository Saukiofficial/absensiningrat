import { Head } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import RfidScanner from '@/Components/RfidScanner';

const COMPANY_LOGO = '/img/logo1.png';

export default function Kiosk({ companyName, companyLogo }) {
    const displayCompanyName = "NingratNet";
    const logoSrc = companyLogo || COMPANY_LOGO;

    const [currentTime, setCurrentTime]     = useState(new Date());
    const [status, setStatus]               = useState('IDLE');
    const [message, setMessage]             = useState('Silakan Tempel Kartu');
    const [employeeName, setEmployeeName]   = useState('');
    const [employeePhoto, setEmployeePhoto] = useState(null);
    const [employeeCode, setEmployeeCode]   = useState('');
    const [scanType, setScanType]           = useState('');
    const [scanTime, setScanTime]           = useState('');
    const [isFocused, setIsFocused]         = useState(true);

    // ==========================================
    // FUNGSI SUARA AI (TEXT-TO-SPEECH)
    // ==========================================
    const speakMessage = (text) => {
        if ('speechSynthesis' in window) {
            // Hentikan suara yang sedang berjalan jika ada yang tap kartu beruntun cepat
            window.speechSynthesis.cancel();

            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'id-ID'; // Set bahasa ke Indonesia
            utterance.rate = 0.9;     // Kecepatan sedikit lambat agar natural
            utterance.pitch = 1;

            // Coba cari suara spesifik Indonesia
            const voices = window.speechSynthesis.getVoices();
            const indonesianVoice = voices.find(voice => voice.lang === 'id-ID' && voice.name.includes('Google'));
            if (indonesianVoice) {
                utterance.voice = indonesianVoice;
            }

            window.speechSynthesis.speak(utterance);
        } else {
            console.warn("Browser Anda tidak mendukung fitur suara (Text-to-Speech).");
        }
    };

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const onFocus = () => setIsFocused(true);
        const onBlur  = () => setIsFocused(false);
        window.addEventListener('focus', onFocus);
        window.addEventListener('blur',  onBlur);
        
        // Load voices awal agar tidak delay saat dipanggil pertama kali
        if ('speechSynthesis' in window) {
            window.speechSynthesis.getVoices();
        }

        return () => {
            window.removeEventListener('focus', onFocus);
            window.removeEventListener('blur',  onBlur);
        };
    }, []);

    const handleScanSuccess = (data) => {
        setStatus('SUCCESS');
        setMessage(data.message);
        setEmployeeName(data.employee);
        setEmployeePhoto(data.photo);
        setEmployeeCode(data.code || '');
        setScanType(data.type);
        setScanTime(data.time);

        // PANGGIL SUARA SAAT BERHASIL
        speakMessage(data.message);

        setTimeout(() => resetKiosk(), 5000);
    };

    const handleScanError = (error) => {
        setStatus('ERROR');
        const errorMsg = error.message || 'Kartu tidak valid.';
        setMessage(errorMsg);

        // PANGGIL SUARA SAAT GAGAL/ERROR
        speakMessage(errorMsg);

        setTimeout(() => resetKiosk(), 3000);
    };

    const resetKiosk = () => {
        setStatus('IDLE');
        setMessage('Silakan Tempel Kartu');
        setEmployeeName('');
        setEmployeePhoto(null);
        setEmployeeCode('');
        setScanType('');
        setScanTime('');
    };

    const hours      = currentTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    const seconds    = currentTime.toLocaleTimeString('id-ID', { second: '2-digit' });
    const dateString = currentTime.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const dateShort  = currentTime.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });

    const css = `
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
        *, *::before, *::after { box-sizing: border-box; }

        .k-root {
            font-family: 'Outfit', sans-serif;
            min-height: 100vh; background: #0f0f0f; color: #fff;
            display: flex; flex-direction: column;
            overflow: hidden; position: relative;
        }
        .k-bg {
            position: absolute; inset: 0; pointer-events: none; overflow: hidden;
        }
        .k-bg::before {
            content: ''; position: absolute; top: -180px; left: -180px;
            width: 650px; height: 650px;
            background: radial-gradient(circle, rgba(255,107,0,.16) 0%, transparent 68%);
            border-radius: 50%; animation: bgBlob 12s ease-in-out infinite alternate;
        }
        .k-bg::after {
            content: ''; position: absolute; bottom: -140px; right: -140px;
            width: 560px; height: 560px;
            background: radial-gradient(circle, rgba(255,149,0,.1) 0%, transparent 68%);
            border-radius: 50%; animation: bgBlob 16s ease-in-out infinite alternate-reverse;
        }
        @keyframes bgBlob {
            from { transform: translate(0,0) scale(1); }
            to   { transform: translate(70px,50px) scale(1.18); }
        }
        .k-grid {
            position: absolute; inset: 0; pointer-events: none;
            background-image:
                linear-gradient(rgba(255,107,0,.04) 1px, transparent 1px),
                linear-gradient(90deg, rgba(255,107,0,.04) 1px, transparent 1px);
            background-size: 56px 56px;
        }

        /* Header */
        .k-header {
            position: relative; z-index: 20;
            display: flex; align-items: center; justify-content: space-between;
            padding: 14px 36px;
            border-bottom: 1px solid rgba(255,107,0,.15);
            background: rgba(10,10,10,.85); backdrop-filter: blur(14px);
        }
        .k-logo-area { display: flex; align-items: center; gap: 12px; }
        .k-logo-img  {
            height: 42px; width: auto; max-width: 180px; object-fit: contain;
            filter: brightness(1.1) drop-shadow(0 0 8px rgba(255,107,0,.35));
        }
        .k-logo-fallback {
            width: 42px; height: 42px;
            background: linear-gradient(135deg, #ff6b00, #ff9500);
            border-radius: 12px; display: flex; align-items: center; justify-content: center;
            box-shadow: 0 0 20px rgba(255,107,0,.4);
        }
        .k-logo-fallback svg { width: 22px; height: 22px; }
        .k-company-name {
            font-family: 'Bebas Neue', sans-serif; font-size: 1.65rem; letter-spacing: 3px;
            background: linear-gradient(90deg, #fff 30%, #ff9500);
            -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        }
        .k-sys-lbl {
            font-size: .62rem; letter-spacing: 2.5px; text-transform: uppercase;
            color: rgba(255,255,255,.22); font-weight: 500;
        }
        .k-live {
            display: flex; align-items: center; gap: 7px;
            background: rgba(255,107,0,.08); border: 1px solid rgba(255,107,0,.25);
            padding: 5px 14px; border-radius: 999px;
            font-size: .62rem; font-weight: 700; letter-spacing: 2px;
            color: #ff9500; text-transform: uppercase;
        }
        .k-live-dot {
            width: 8px; height: 8px; border-radius: 50%; background: #ff6b00;
            animation: livePulse 1.4s ease-in-out infinite;
        }
        @keyframes livePulse {
            0%,100% { opacity:1; box-shadow: 0 0 0 0 rgba(255,107,0,.5); }
            50%      { opacity:.6; box-shadow: 0 0 0 6px rgba(255,107,0,0); }
        }

        /* Main */
        .k-main {
            flex: 1; position: relative; z-index: 10;
            display: grid; grid-template-columns: 400px 1px 1fr;
            align-items: stretch;
            max-width: 1440px; width: 100%; margin: 0 auto;
            padding: 36px 40px; gap: 0;
        }
        .k-divider {
            background: linear-gradient(to bottom, transparent, rgba(255,107,0,.28), transparent);
            margin: 0 30px; align-self: stretch;
        }

        /* Left */
        .k-left {
            display: flex; flex-direction: column;
            align-items: center; justify-content: center; gap: 26px;
        }
        .k-clock { text-align: center; }
        .k-clock-row {
            display: flex; align-items: flex-start;
            justify-content: center; gap: 0; line-height: 1;
        }
        .k-clock-hm {
            font-family: 'Bebas Neue', sans-serif;
            font-size: clamp(5.5rem, 8.5vw, 8rem);
            background: linear-gradient(175deg, #fff 35%, rgba(255,149,0,.65));
            -webkit-background-clip: text; -webkit-text-fill-color: transparent;
            letter-spacing: 3px;
            filter: drop-shadow(0 0 34px rgba(255,107,0,.2));
        }
        .k-clock-sep {
            font-family: 'Bebas Neue', sans-serif;
            font-size: clamp(5.5rem, 8.5vw, 8rem);
            color: #ff6b00; line-height: 1;
            animation: sepBlink 1s step-end infinite;
        }
        @keyframes sepBlink { 0%,100%{opacity:1} 50%{opacity:.12} }
        .k-clock-sec {
            font-family: 'Bebas Neue', sans-serif; font-size: 1.9rem;
            color: #ff9500; margin-top: 12px; margin-left: 6px;
            letter-spacing: 2px; align-self: flex-start;
        }
        .k-date-pill {
            display: inline-flex; align-items: center; gap: 8px;
            background: rgba(255,107,0,.07); border: 1px solid rgba(255,107,0,.2);
            border-radius: 999px; padding: 7px 20px; margin-top: 10px;
            font-size: .8rem; font-weight: 500; color: rgba(255,255,255,.65);
            letter-spacing: .4px; text-transform: capitalize;
        }
        .k-date-pill svg { width: 14px; height: 14px; color: #ff9500; flex-shrink: 0; }

        /* Tap zone */
        .k-tap { width: 100%; max-width: 340px; border-radius: 22px; }
        .k-tap-inner {
            background: rgba(255,255,255,.03);
            border: 1.5px solid rgba(255,107,0,.22); border-radius: 22px;
            padding: 36px 28px; display: flex; flex-direction: column;
            align-items: center; gap: 20px; text-align: center;
            backdrop-filter: blur(12px); transition: all .4s;
        }
        .k-tap.success .k-tap-inner { border-color: rgba(34,197,94,.5); background: rgba(34,197,94,.05); }
        .k-tap.error   .k-tap-inner { border-color: rgba(239,68,68,.5);  background: rgba(239,68,68,.05); }

        .k-ring-wrap { position: relative; width: 130px; height: 130px; }
        .k-ring {
            position: absolute; inset: 0; border: 2px solid rgba(255,107,0,.3);
            border-radius: 50%; animation: ringOut 2.5s ease-out infinite;
        }
        .k-ring:nth-child(2) { animation-delay: .85s; }
        .k-ring:nth-child(3) { animation-delay: 1.7s; }
        @keyframes ringOut {
            0%   { transform: scale(.65); opacity: .9; border-color: rgba(255,107,0,.55); }
            100% { transform: scale(1.65); opacity: 0; border-color: rgba(255,107,0,0); }
        }
        .k-ring-center { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
        .k-ring-icon {
            width: 90px; height: 90px;
            background: linear-gradient(135deg, #ff6b00, #ff9500); border-radius: 50%;
            display: flex; align-items: center; justify-content: center;
            box-shadow: 0 0 36px rgba(255,107,0,.55), inset 0 1px 0 rgba(255,255,255,.2);
        }
        .k-ring-icon svg { width: 44px; height: 44px; }
        .k-tap-lbl {
            font-size: 1.75rem; font-weight: 800; letter-spacing: 2px;
            color: #fff; text-transform: uppercase;
        }
        .k-tap-sub {
            font-size: 1rem; color: rgba(255,255,255,.55);
            animation: subFade 2.2s ease-in-out infinite;
        }
        @keyframes subFade { 0%,100%{opacity:.38} 50%{opacity:.72} }
        .k-status-icon {
            width: 110px; height: 110px; border-radius: 50%;
            display: flex; align-items: center; justify-content: center;
            animation: popIn .38s cubic-bezier(.34,1.56,.64,1);
        }
        @keyframes popIn { from{transform:scale(.4);opacity:0} to{transform:scale(1);opacity:1} }
        .k-status-icon.success { background: linear-gradient(135deg,#16a34a,#22c55e); box-shadow: 0 0 40px rgba(34,197,94,.5); }
        .k-status-icon.error   { background: linear-gradient(135deg,#dc2626,#ef4444); box-shadow: 0 0 40px rgba(239,68,68,.5); }
        .k-status-icon svg { width: 52px; height: 52px; }

        /* RIGHT: Wide ID Card */
        .k-right {
            display: flex; align-items: center; justify-content: center;
            padding-left: 30px;
        }
        .k-card {
            width: 100%; max-width: 680px; background: #fff;
            border-radius: 28px; overflow: visible;
            box-shadow: 0 32px 80px rgba(0,0,0,.55), 0 0 0 1px rgba(255,107,0,.08);
            transition: all .65s cubic-bezier(.34,1.2,.64,1);
        }
        .k-card.idle    { filter: grayscale(1); opacity: .4; transform: scale(.97) translateY(8px); }
        .k-card.success { filter: none; opacity: 1; transform: scale(1) translateY(0); }
        .k-card.error   { filter: grayscale(.5); opacity: .55; }

        /* Card Banner */
        .k-card-banner {
            height: 140px;
            background: linear-gradient(130deg, #cc4e00 0%, #ff6b00 40%, #ff9500 75%, #ffb84d 100%);
            position: relative; overflow: hidden;
            display: flex; align-items: center; padding: 0 32px;
            justify-content: flex-end;
            border-radius: 28px 28px 0 0;
        }
        .k-card-banner::before {
            content: ''; position: absolute; top: -60px; right: -60px;
            width: 220px; height: 220px; border: 44px solid rgba(255,255,255,.07); border-radius: 50%;
        }
        .k-card-banner::after {
            content: ''; position: absolute; top: 10px; right: 110px;
            width: 140px; height: 140px; border: 22px solid rgba(255,255,255,.05); border-radius: 50%;
        }
        .k-banner-left {
            position: absolute; z-index: 2;
            left: 50%; top: 50%;
            transform: translate(-50%, -50%);
            text-align: center;
        }
        .k-banner-tag {
            font-size: .62rem; font-weight: 700; letter-spacing: 3px;
            text-transform: uppercase; color: rgba(255,255,255,.65); margin-bottom: 4px;
        }
        .k-banner-company {
            font-family: 'Bebas Neue', sans-serif; font-size: 1.9rem;
            letter-spacing: 3px; color: #fff; text-shadow: 0 2px 8px rgba(0,0,0,.2);
        }
        .k-banner-logo-img {
            position: relative; z-index: 2;
            height: 50px; width: auto; max-width: 150px; object-fit: contain;
            filter: brightness(0) invert(1) drop-shadow(0 1px 4px rgba(0,0,0,.25));
        }
        .k-banner-logo-fb {
            position: relative; z-index: 2;
            width: 50px; height: 50px;
            background: rgba(255,255,255,.18); border-radius: 12px;
            display: flex; align-items: center; justify-content: center;
        }
        .k-banner-logo-fb svg { width: 26px; height: 26px; color: rgba(255,255,255,.75); }

        /* Card Body: left col photo | right col info */
        .k-card-body {
            display: grid; grid-template-columns: 210px 1fr;
            background: #fff;
        }
        .k-card-left {
            display: flex; flex-direction: column; align-items: center;
            padding: 0 20px 28px; border-right: 1px solid #f0f0f0;
        }
        .k-avatar-wrap {
            margin-top: -52px; margin-bottom: 16px;
            padding: 4px; background: #fff; border-radius: 50%;
            box-shadow: 0 8px 28px rgba(255,107,0,.18);
            position: relative; z-index: 10;
        }
        .k-avatar {
            width: 116px; height: 116px; border-radius: 50%; overflow: hidden;
            border: 3px solid rgba(255,107,0,.12); background: #f5f5f5;
            display: flex; align-items: center; justify-content: center;
        }
        .k-avatar img { width: 100%; height: 100%; object-fit: cover; }
        .k-avatar-init {
            font-family: 'Bebas Neue', sans-serif; font-size: 3.2rem;
            background: linear-gradient(135deg,#ff6b00,#ff9500);
            -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        }
        .k-avatar-ph svg { width: 60px; height: 60px; color: #e0e0e0; }
        .k-emp-name {
            font-size: 1.05rem; font-weight: 800; color: #1a1a1a;
            text-align: center; line-height: 1.25; margin-bottom: 4px;
            transition: filter .4s;
        }
        .k-emp-dept {
            font-size: .7rem; color: #ff7a00; font-weight: 700;
            text-transform: uppercase; letter-spacing: 1px; text-align: center;
            transition: filter .4s;
        }
        .k-emp-code {
            font-family: 'Bebas Neue', sans-serif; font-size: .85rem;
            letter-spacing: 2px; color: #bbb; margin-top: 8px; text-align: center;
            transition: filter .4s;
        }
        .k-emp-name.blurred,
        .k-emp-dept.blurred,
        .k-emp-code.blurred { filter: blur(5px); }

        /* Divider strip inside card */
        .k-card-vdiv { width: 1px; background: #f0f0f0; }

        /* Right col */
        .k-card-right {
            padding: 24px 28px; display: flex; flex-direction: column; gap: 18px;
        }
        .k-info-grid {
            display: grid; grid-template-columns: 1fr 1fr; gap: 12px 20px;
        }
        .k-info-lbl {
            font-size: .58rem; font-weight: 700; letter-spacing: 2px;
            text-transform: uppercase; color: #bbb; margin-bottom: 3px;
        }
        .k-info-val {
            font-size: .9rem; font-weight: 700; color: #1a1a1a;
            transition: filter .4s;
        }
        .k-info-val.ph { color: #ddd; font-weight: 400; }
        .k-sep { height: 1px; background: #f2f2f2; }

        /* Attendance box */
        .k-att {
            border-radius: 18px; padding: 18px 22px;
            border: 1.5px solid; transition: all .4s;
        }
        .k-att.waiting   { background: #fafafa; border-color: #efefef; }
        .k-att.check-in  { background: linear-gradient(135deg,#f0fdf4,#dcfce7); border-color: #86efac; }
        .k-att.check-out { background: linear-gradient(135deg,#eff6ff,#dbeafe); border-color: #93c5fd; }
        .k-att-top {
            display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;
        }
        .k-att-lbl {
            font-size: .58rem; font-weight: 700; letter-spacing: 2.5px;
            text-transform: uppercase; color: #bbb;
        }
        .k-att-row { display: flex; align-items: center; gap: 7px; }
        .k-att-dot { width: 9px; height: 9px; border-radius: 50%; }
        .k-att-dot.in  { background: #22c55e; animation: livePulse 1.2s infinite; }
        .k-att-dot.out { background: #3b82f6; animation: livePulse 1.2s infinite; }
        .k-att-type { font-size: .88rem; font-weight: 800; letter-spacing: .5px; }
        .k-att-type.in   { color: #15803d; }
        .k-att-type.out  { color: #1d4ed8; }
        .k-att-type.wait { color: #ccc; font-size: .8rem; }
        .k-att-time-row { display: flex; align-items: baseline; gap: 12px; }
        .k-att-time {
            font-family: 'Bebas Neue', sans-serif;
            font-size: 3rem; letter-spacing: 3px; color: #1a1a1a; line-height: 1;
        }
        .k-att-date { font-size: .72rem; color: #999; font-weight: 500; }
        .k-att-msg { font-size: .8rem; color: #888; font-weight: 500; margin-top: 6px; transition: filter .4s; }
        .k-att-msg.blurred { filter: blur(4px); }

        /* Card Footer */
        .k-card-foot {
            background: #f9f9f9; border-top: 1px solid #efefef;
            padding: 11px 28px; display: flex; justify-content: space-between; align-items: center;
            border-radius: 0 0 28px 28px;
        }
        .k-foot-l { font-size: .6rem; font-weight: 600; letter-spacing: 1.5px; color: #ccc; text-transform: uppercase; }
        .k-verified {
            display: flex; align-items: center; gap: 4px;
            font-size: .6rem; font-weight: 700; letter-spacing: 1.5px;
            color: #ff9500; text-transform: uppercase;
        }
        .k-verified svg { width: 11px; height: 11px; }

        /* Focus Guard */
        .k-focus-guard {
            position: fixed; inset: 0; z-index: 50;
            background: rgba(0,0,0,.93); backdrop-filter: blur(18px);
            display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer;
        }
        .k-focus-icon {
            width: 100px; height: 100px;
            background: linear-gradient(135deg,#ff6b00,#ff9500); border-radius: 50%;
            display: flex; align-items: center; justify-content: center;
            margin-bottom: 30px;
            animation: bounceSlow 1.7s ease-in-out infinite;
            box-shadow: 0 0 60px rgba(255,107,0,.5);
        }
        .k-focus-icon svg { width: 50px; height: 50px; }
        @keyframes bounceSlow { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-16px)} }
        .k-focus-title {
            font-family: 'Bebas Neue', sans-serif;
            font-size: 3.8rem; letter-spacing: 6px; color: #fff; margin-bottom: 10px;
        }
        .k-focus-sub  { font-size: 1.1rem; color: rgba(255,255,255,.55); }
        .k-focus-hint {
            font-size: .72rem; color: rgba(255,255,255,.22); margin-top: 30px;
            letter-spacing: 1px; animation: subFade 2s infinite;
        }

        /* Error Popup Overlay */
        .k-error-popup {
            position: fixed; inset: 0; z-index: 60;
            background: rgba(0,0,0,.82); backdrop-filter: blur(20px);
            display: flex; flex-direction: column; align-items: center; justify-content: center;
            animation: fadeInPop .25s ease;
        }
        @keyframes fadeInPop { from{opacity:0} to{opacity:1} }
        .k-error-box {
            background: #1a1a1a;
            border: 2px solid rgba(239,68,68,.45);
            border-radius: 32px;
            padding: 60px 72px;
            display: flex; flex-direction: column; align-items: center; gap: 22px;
            box-shadow: 0 0 80px rgba(239,68,68,.25), 0 40px 80px rgba(0,0,0,.6);
            animation: popIn .35s cubic-bezier(.34,1.56,.64,1);
            max-width: 560px; width: 90%;
        }
        .k-error-popup-icon {
            width: 130px; height: 130px; border-radius: 50%;
            background: linear-gradient(135deg,#dc2626,#ef4444);
            display: flex; align-items: center; justify-content: center;
            box-shadow: 0 0 60px rgba(239,68,68,.5);
        }
        .k-error-popup-icon svg { width: 65px; height: 65px; }
        .k-error-popup-title {
            font-family: 'Bebas Neue', sans-serif;
            font-size: 4rem; letter-spacing: 5px; color: #fff;
        }
        .k-error-popup-msg {
            font-size: 1.25rem; color: rgba(255,255,255,.65);
            font-weight: 500; text-align: center; line-height: 1.5;
        }
        .k-error-popup-hint {
            font-size: .75rem; letter-spacing: 2px; color: rgba(255,255,255,.2);
            text-transform: uppercase; margin-top: 10px;
            animation: subFade 1.5s ease-in-out infinite;
        }

        /* Page Footer */
        .k-footer {
            position: relative; z-index: 20;
            border-top: 1px solid rgba(255,107,0,.1); padding: 9px 36px;
            display: flex; justify-content: space-between; align-items: center;
        }
        .k-foot-txt {
            font-size: .58rem; letter-spacing: 2px; text-transform: uppercase;
            color: rgba(255,255,255,.18); font-weight: 500;
        }
        .k-foot-accent { color: rgba(255,107,0,.45); }

        /* Corner decorations */
        .k-corner { position: absolute; pointer-events: none; opacity: .06; }
        .k-corner.tl { top: 70px; left: 16px; }
        .k-corner.br { bottom: 44px; right: 16px; transform: rotate(180deg); }
    `;

    const isSuccess = status === 'SUCCESS';
    const isError   = status === 'ERROR';
    const isIdle    = status === 'IDLE';

    return (
        <div className="k-root">
            <style>{css}</style>
            <Head title="Kiosk Absensi" />
            <RfidScanner onScanSuccess={handleScanSuccess} onScanError={handleScanError} />

            <div className="k-bg" />
            <div className="k-grid" />

            <svg className="k-corner tl" width="200" height="200" viewBox="0 0 200 200" fill="none">
                <circle cx="0" cy="0" r="180" stroke="#ff6b00" strokeWidth="1.5"/>
                <circle cx="0" cy="0" r="135" stroke="#ff6b00" strokeWidth="1"/>
                <circle cx="0" cy="0" r="90"  stroke="#ff6b00" strokeWidth=".8"/>
            </svg>
            <svg className="k-corner br" width="200" height="200" viewBox="0 0 200 200" fill="none">
                <circle cx="0" cy="0" r="180" stroke="#ff6b00" strokeWidth="1.5"/>
                <circle cx="0" cy="0" r="130" stroke="#ff6b00" strokeWidth="1"/>
            </svg>

            {/* Focus Guard */}
            {!isFocused && (
                <div className="k-focus-guard" onClick={() => { window.focus(); setIsFocused(true); }}>
                    <div className="k-focus-icon">
                        <svg fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5"/>
                        </svg>
                    </div>
                    <h2 className="k-focus-title">SCANNER PAUSED</h2>
                    <p className="k-focus-sub">Klik di mana saja untuk mengaktifkan kembali</p>
                    <p className="k-focus-hint">Browser kehilangan fokus sistem</p>
                </div>
            )}

            {/* Error Popup Overlay */}
            {isError && (
                <div className="k-error-popup">
                    <div className="k-error-box">
                        <div className="k-error-popup-icon">
                            <svg fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth="3">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
                            </svg>
                        </div>
                        <h2 className="k-error-popup-title">ABSENSI GAGAL</h2>
                        <p className="k-error-popup-msg">{message}</p>
                        <span className="k-error-popup-hint">Menutup otomatis...</span>
                    </div>
                </div>
            )}

            {/* Header */}
            <header className="k-header">
                <div className="k-logo-area">
                    {logoSrc ? (
                        <img src={logoSrc} alt={displayCompanyName} className="k-logo-img" />
                    ) : (
                        <>
                            <div className="k-logo-fallback">
                                <svg fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
                                </svg>
                            </div>
                            <span className="k-company-name">{displayCompanyName}</span>
                        </>
                    )}
                </div>
                <span className="k-sys-lbl">Sistem Absensi Digital</span>
                <div className="k-live">
                    <span className="k-live-dot" />
                    LIVE SYSTEM
                </div>
            </header>

            {/* Main */}
            <main className="k-main">

                {/* Left: Clock + Tap */}
                <div className="k-left">
                    <div className="k-clock">
                        <div className="k-clock-row">
                            <span className="k-clock-hm">{hours.split(':')[0]}</span>
                            <span className="k-clock-sep">:</span>
                            <span className="k-clock-hm">{hours.split(':')[1]}</span>
                            <span className="k-clock-sec">{seconds}</span>
                        </div>
                        <div className="k-date-pill">
                            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                            </svg>
                            {dateString}
                        </div>
                    </div>

                    <div className={`k-tap ${status.toLowerCase()}`}>
                        <div className="k-tap-inner">
                            {isIdle && (
                                <>
                                    <div className="k-ring-wrap">
                                        <div className="k-ring"/><div className="k-ring"/><div className="k-ring"/>
                                        <div className="k-ring-center">
                                            <div className="k-ring-icon">
                                                <svg fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth="2">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"/>
                                                </svg>
                                            </div>
                                        </div>
                                    </div>
                                    <span className="k-tap-lbl">Tempel Kartu</span>
                                    <span className="k-tap-sub">Dekatkan kartu ke reader RFID</span>
                                </>
                            )}
                            {isSuccess && (
                                <>
                                    <div className="k-status-icon success">
                                        <svg fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth="3">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
                                        </svg>
                                    </div>
                                    <span className="k-tap-lbl" style={{color:'#22c55e'}}>Absensi Berhasil</span>
                                    <span className="k-tap-sub">Data telah tersimpan</span>
                                </>
                            )}
                            {isError && (
                                <>
                                    <div className="k-status-icon error">
                                        <svg fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth="3">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
                                        </svg>
                                    </div>
                                    <span className="k-tap-lbl">Gagal</span>
                                    <span className="k-tap-sub">{message}</span>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                <div className="k-divider" />

                {/* Right: Wide Employee ID Card */}
                <div className="k-right">
                    <div className={`k-card ${isSuccess ? 'success' : isError ? 'error' : 'idle'}`}>

                        {/* Banner */}
                        <div className="k-card-banner">
                            <div className="k-banner-left">
                                <div className="k-banner-tag">Kartu Identitas Karyawan</div>
                                <div className="k-banner-company">{displayCompanyName}</div>
                            </div>
                            {logoSrc ? (
                                <img src={logoSrc} alt="Logo" className="k-banner-logo-img" />
                            ) : (
                                <div className="k-banner-logo-fb">
                                    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
                                    </svg>
                                </div>
                            )}
                        </div>

                        {/* Body */}
                        <div className="k-card-body">

                            {/* Photo + Identity */}
                            <div className="k-card-left">
                                <div className="k-avatar-wrap">
                                    <div className="k-avatar">
                                        {isSuccess && employeePhoto ? (
                                            <img src={employeePhoto} alt="Foto Karyawan" />
                                        ) : isSuccess && !employeePhoto ? (
                                            <span className="k-avatar-init">{employeeName.charAt(0)}</span>
                                        ) : (
                                            <div className="k-avatar-ph">
                                                <svg fill="currentColor" viewBox="0 0 24 24">
                                                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                                                </svg>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <p className={`k-emp-name ${!isSuccess ? 'blurred' : ''}`}>
                                    {employeeName || 'Nama Karyawan'}
                                </p>
                                <p className={`k-emp-dept ${!isSuccess ? 'blurred' : ''}`}>
                                    {isSuccess ? 'Karyawan Tetap' : 'Jabatan / Divisi'}
                                </p>
                                <p className={`k-emp-code ${!isSuccess ? 'blurred' : ''}`}>
                                    {employeeCode || 'NIK-000000'}
                                </p>
                            </div>

                            {/* Info + Attendance */}
                            <div className="k-card-right">
                                <div className="k-info-grid">
                                    <div>
                                        <div className="k-info-lbl">Perusahaan</div>
                                        <div className="k-info-val">PT NingratNet </div>
                                    </div>
                                    <div>
                                        <div className="k-info-lbl">Departemen</div>
                                        <div className={`k-info-val ${!isSuccess ? 'ph' : ''}`}>
                                            {isSuccess ? 'Teknologi Informasi' : '—'}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="k-info-lbl">Tanggal</div>
                                        <div className="k-info-val">{dateShort}</div>
                                    </div>
                                    <div>
                                        <div className="k-info-lbl">Shift Kerja</div>
                                        <div className={`k-info-val ${!isSuccess ? 'ph' : ''}`}>
                                            {isSuccess ? 'Pagi 07:00 – 16:00' : '—'}
                                        </div>
                                    </div>
                                </div>

                                <div className="k-sep" />

                                {/* Attendance Status */}
                                <div className={`k-att ${isSuccess ? (scanType === 'IN' ? 'check-in' : 'check-out') : 'waiting'}`}>
                                    <div className="k-att-top">
                                        <span className="k-att-lbl">Status Absensi</span>
                                        <div className="k-att-row">
                                            {isSuccess ? (
                                                <>
                                                    <span className={`k-att-dot ${scanType === 'IN' ? 'in' : 'out'}`} />
                                                    <span className={`k-att-type ${scanType === 'IN' ? 'in' : 'out'}`}>
                                                        {scanType === 'IN' ? 'ABSEN MASUK' : 'ABSEN PULANG'}
                                                    </span>
                                                </>
                                            ) : (
                                                <span className="k-att-type wait">MENUNGGU KARTU...</span>
                                            )}
                                        </div>
                                    </div>
                                    {isSuccess ? (
                                        <>
                                            <div className="k-att-time-row">
                                                <span className="k-att-time">{scanTime}</span>
                                                <span className="k-att-date">{dateShort}</span>
                                            </div>
                                            <p className="k-att-msg">{message}</p>
                                        </>
                                    ) : (
                                        <p className="k-att-msg blurred">Tempelkan kartu untuk mencatat kehadiran Anda</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Card Footer */}
                        <div className="k-card-foot">
                            <span className="k-foot-l">PT NINGRAT· KIOSK</span>
                            <span className="k-verified">
                                <svg fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/>
                                </svg>
                                VERIFIED
                            </span>
                        </div>

                    </div>
                </div>
            </main>

            {/* Page Footer */}
            <footer className="k-footer">
                <span className="k-foot-txt">KIOSK SYSTEM <span className="k-foot-accent">V2.0</span></span>
                <span className="k-foot-txt">POWERED BY <span className="k-foot-accent">NINGRAT HR</span></span>
                <span className="k-foot-txt">{dateString}</span>
            </footer>
        </div>
    );
}