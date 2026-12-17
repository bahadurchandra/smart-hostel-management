import { useEffect, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { FaQrcode, FaTimes } from 'react-icons/fa';
import axios from 'axios';

const QRScanner = () => {
  const [scanResult, setScanResult] = useState(null);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    if (isScanning) {
      const scanner = new Html5QrcodeScanner(
        "reader",
        { fps: 5, qrbox: { width: 250, height: 250 } },
        false
      );

      scanner.render(onScanSuccess, onScanFailure);

      let busy = false;
async function onScanSuccess(token) {
  if (busy) return;
  busy = true;
  try {
    const { data } = await axios.post('http://localhost:5000/api/passes/verify', { token });
    setScanResult({ valid: true, title: data.message, name: data.who });
  } catch (error) {
    setScanResult({ valid: false, title: 'Rejected', name: error.response?.data?.message || 'Server error' });
  }
  setIsScanning(false);
}

      function onScanFailure(error) {
        // Handle scan failure (optional)
      }

      return () => {
        scanner.clear().catch(error => console.error("Failed to clear scanner", error));
      };
    }
  }, [isScanning]);

 return (
  <div className="rounded-lg border border-slate-200 bg-white p-5 shadow">
    <h2 className="mb-3 text-sm font-semibold">Meal pass scanner</h2>
    {!isScanning && !scanResult && (
      <button onClick={() => setIsScanning(true)} className="w-full rounded-md bg-slate-900 py-2 font-medium text-white">Start camera scanner</button>
    )}
    {isScanning && (
      <div>
        <div id="reader" className="w-full"></div>
        <button onClick={() => setIsScanning(false)} className="mt-3 w-full text-rose-700">Cancel scanning</button>
      </div>
    )}
    {scanResult && (
      <div className={`rounded-md p-4 text-center ${scanResult.valid ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>
        <p className="text-lg font-semibold capitalize">{scanResult.title}</p>
<p className="mt-1">{scanResult.name}</p>
        <button onClick={() => setScanResult(null)} className="mt-3 rounded-md bg-slate-900 px-4 py-2 font-medium text-white">Scan next</button>
      </div>
    )}
  </div>
);
};

export default QRScanner;