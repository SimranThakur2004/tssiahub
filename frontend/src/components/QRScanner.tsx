import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CameraIcon, XIcon, AlertTriangleIcon, CheckCircleIcon, ActivityIcon } from 'lucide-react';
import jsQR from 'jsqr';

interface QRScannerProps {
  onScan: (data: string) => void;
  onClose: () => void;
  inline?: boolean;
}

export function QRScanner({ onScan, onClose, inline = false }: QRScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [error, setError] = useState<string>('');
  const [scannedCode, setScannedCode] = useState<string>('');
  const streamRef = useRef<MediaStream | null>(null);
  const animationRef = useRef<number | null>(null);
  const lastScannedRef = useRef<string>('');

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startCamera = async () => {
    setError('');
    setScannedCode('');
    setHasPermission(null);
    lastScannedRef.current = '';

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Camera not supported. Please use Chrome, Firefox, or Edge on HTTPS or localhost.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' }, // prefer back camera on mobile
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;

      const video = videoRef.current;
      if (!video) {
        throw new Error('Video element not ready. Please try again.');
      }

      video.srcObject = stream;

      video.onloadedmetadata = () => {
        video
          .play()
          .then(() => {
            setHasPermission(true);
            startScanning();
          })
          .catch((err: any) => {
            setError('Could not start video: ' + err.message);
            setHasPermission(false);
          });
      };

      // Safety timeout if onloadedmetadata never fires
      setTimeout(() => {
        if (!hasPermission) {
          video
            .play()
            .then(() => {
              setHasPermission(true);
              startScanning();
            })
            .catch(() => {
              // eslint-disable-next-line @typescript-eslint/no-empty-function
            });
        }
      }, 3000);
    } catch (err: any) {
      setHasPermission(false);
      if (err.name === 'NotAllowedError') {
        setError('Camera permission denied. Click the camera icon in your browser address bar and allow access, then try again.');
      } else if (err.name === 'NotFoundError') {
        setError('No camera found on this device.');
      } else if (err.name === 'NotReadableError') {
        setError('Camera is already in use by another app. Close other apps using the camera and try again.');
      } else if (err.name === 'SecurityError') {
        setError('Camera requires a secure connection (HTTPS or localhost).');
      } else {
        setError(err.message || 'Camera access failed. Please check your browser settings.');
      }
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  };

  const startScanning = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const scan = () => {
      if (video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'dontInvert',
        });

        if (code && code.data && code.data !== lastScannedRef.current) {
          lastScannedRef.current = code.data;
          setScannedCode(code.data);
          stopCamera();
          // Pass result directly to verifier — no backend call needed
          setTimeout(() => onScan(code.data), 500); // small delay to show "Detected" state
          return;
        }
      }
      animationRef.current = requestAnimationFrame(scan);
    };

    scan();
  };

  return (
    <div className={inline ? "w-full h-full flex flex-col items-center justify-center bg-slate-50/50 p-4 relative overflow-hidden" : "fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className={`relative bg-white border border-slate-200 overflow-hidden w-full flex flex-col shadow-2xl ${inline ? 'max-w-xl rounded-[2.5rem]' : 'max-w-md rounded-[2.5rem] max-h-[90vh]'}`}
      >

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center shadow-inner">
              <CameraIcon className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <h3 className="font-black text-slate-900 uppercase tracking-tight">QR Terminal</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-0.5">Alignment Protocol Active</p>
            </div>
          </div>
          {!inline && (
            <button
              onClick={() => {
                stopCamera();
                onClose();
              }}
              className="p-2.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-900 transition-all active:scale-95"
            >
              <XIcon className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Scanner Area */}
        <div className="relative aspect-square md:aspect-video flex-1 min-h-[300px] bg-slate-900 shrink-0 overflow-hidden group">
          
          {/* Always render video to maintain ref */}
          <video
            ref={videoRef}
            className={`w-full h-full object-cover transition-opacity duration-500 ${hasPermission && !scannedCode ? 'opacity-100' : 'opacity-0 absolute inset-0'}`}
            autoPlay
            muted
            playsInline
          />
          <canvas ref={canvasRef} className="hidden" />

          {/* Loading — waiting for permission */}
          {hasPermission === null && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-indigo-200 text-[10px] font-black uppercase tracking-widest">Initialising Uplink…</p>
              </div>
            </div>
          )}

          {/* Camera denied / error */}
          {hasPermission === false && (
            <div className="absolute inset-0 flex items-center justify-center p-8 bg-slate-900">
              <div className="text-center max-w-xs">
                <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-2xl">
                  <AlertTriangleIcon className="w-8 h-8 text-red-400" />
                </div>
                <p className="text-red-400 mb-2 font-black uppercase tracking-tighter text-lg">System Lockout</p>
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-6 leading-loose">{error}</p>

                <button
                  onClick={startCamera}
                  className="w-full py-4 bg-white text-slate-900 rounded-2xl hover:bg-slate-100 transition-all font-black uppercase tracking-[0.2em] text-[10px] shadow-xl"
                >
                  Retry Protocol
                </button>
              </div>
            </div>
          )}

          {hasPermission && !scannedCode && (
            <>
              {/* Scanner Frame */}
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="relative w-2/3 h-2/3 max-w-[280px] max-h-[280px]">
                  {/* Modern Thick Corners */}
                  <div className="absolute top-0 left-0 w-12 h-12 border-t-8 border-l-8 border-indigo-500 rounded-tl-3xl shadow-[0_0_30px_rgba(99,102,241,0.5)]" />
                  <div className="absolute top-0 right-0 w-12 h-12 border-t-8 border-r-8 border-indigo-500 rounded-tr-3xl shadow-[0_0_30px_rgba(99,102,241,0.5)]" />
                  <div className="absolute bottom-0 left-0 w-12 h-12 border-b-8 border-l-8 border-indigo-500 rounded-bl-3xl shadow-[0_0_30px_rgba(99,102,241,0.5)]" />
                  <div className="absolute bottom-0 right-0 w-12 h-12 border-b-8 border-r-8 border-indigo-500 rounded-br-3xl shadow-[0_0_30px_rgba(99,102,241,0.5)]" />
                </div>
              </div>

              {/* Laser Scan Line */}
              <div className="absolute inset-0 overflow-hidden flex items-center justify-center pointer-events-none">
                <div className="w-3/4 max-w-[300px] h-1 bg-gradient-to-r from-transparent via-indigo-400 to-transparent blur-[2px] animate-[scan_2.5s_ease-in-out_infinite]" />
              </div>

              {/* Vignette */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-slate-900/60 pointer-events-none" />
            </>
          )}

          {/* QR Detected State */}
          <AnimatePresence mode="wait">
            {scannedCode && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex items-center justify-center bg-emerald-500/90 backdrop-blur-md"
              >
                <div className="text-center p-8">
                  <motion.div
                    initial={{ scale: 0.5, rotate: -45 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', damping: 12 }}
                    className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl"
                  >
                    <CheckCircleIcon className="w-12 h-12 text-emerald-500" />
                  </motion.div>
                  <p className="text-white font-black text-2xl uppercase tracking-tighter mb-2">Code Captured</p>
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/20 rounded-full border border-white/30">
                    <span className="text-[10px] font-black text-white uppercase tracking-widest truncate max-w-[200px]">Node ID: {scannedCode}</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Actions */}
        <div className="p-6 md:p-8 bg-white flex gap-4 shrink-0">
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="flex-1 py-5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-400 font-black text-xs uppercase tracking-[0.2em] hover:bg-slate-100 transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <XIcon className="w-4 h-4" /> Cancel
          </button>
          <button
            onClick={startCamera}
            disabled={!scannedCode && hasPermission === true}
            className="flex-[2] py-5 rounded-2xl bg-indigo-600 text-white font-black text-xs uppercase tracking-[0.2em] hover:bg-indigo-700 hover:shadow-xl hover:shadow-indigo-600/20 transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed group shadow-lg shadow-indigo-600/10"
          >
            <div className="flex items-center justify-center gap-3">
              <ActivityIcon className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
              <span>Rescan Node</span>
            </div>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
