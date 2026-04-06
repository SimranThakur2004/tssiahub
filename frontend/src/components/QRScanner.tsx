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
    <div className={inline ? "w-full h-full flex flex-col bg-slate-900 relative overflow-hidden" : "fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"}>
      <motion.div 
        initial={inline ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 20 }}
        animate={inline ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
        className={`relative overflow-hidden w-full flex flex-col flex-1 h-full ${inline ? 'rounded-none border-none shadow-none' : 'bg-white border border-slate-200 max-w-md rounded-[2.5rem] max-h-[90vh] shadow-2xl'}`}
      >

        {/* Header - Subtler for inline, bold for modal */}
        {!inline ? (
          <div className="flex items-center justify-between p-6 border-b border-slate-100 shrink-0 bg-white">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center shadow-inner">
                <CameraIcon className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 tracking-tight">QR Scanner</h3>
                <p className="text-xs font-semibold text-gray-500 mt-0.5">Position QR code within frame</p>
              </div>
            </div>
            <button
              onClick={() => {
                stopCamera();
                onClose();
              }}
              className="p-2.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-900 transition-all active:scale-95"
            >
              <XIcon className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <div className="absolute top-0 left-0 right-0 z-50 p-6 flex justify-between items-start pointer-events-none">
             <div className="bg-slate-900/50 backdrop-blur-md border border-white/10 px-4 py-2 rounded-2xl pointer-events-none">
               <h3 className="font-black text-white uppercase tracking-widest text-xs flex items-center gap-2">
                 <CameraIcon className="w-4 h-4 text-indigo-400" /> Scanner Active
               </h3>
             </div>
          </div>
        )}

        {/* Scanner Area */}
        <div className={`relative flex-1 bg-slate-900 shrink-0 overflow-hidden group ${inline ? 'w-full h-full min-h-[300px]' : 'aspect-square md:aspect-video min-h-[300px]'}`}>
          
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
                <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-blue-200 text-xs font-bold tracking-widest uppercase">Starting Camera...</p>
              </div>
            </div>
          )}

          {/* Camera denied / error */}
          {hasPermission === false && (
            <div className="absolute inset-0 flex items-center justify-center p-8 bg-slate-900 z-50">
              <div className="text-center max-w-xs">
                <div className="w-16 h-16 bg-red-50 border border-red-100 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-md">
                  <AlertTriangleIcon className="w-8 h-8 text-red-500" />
                </div>
                <p className="text-white mb-2 font-bold text-lg">Camera Error</p>
                <p className="text-gray-400 text-xs font-medium mb-6 leading-relaxed">{error}</p>

                <button
                  onClick={startCamera}
                  className="w-full py-4 bg-white text-gray-900 rounded-xl hover:bg-gray-100 transition-all font-bold text-sm shadow-md"
                >
                  Retry Camera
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
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-transparent to-slate-900/90 pointer-events-none" />
            </>
          )}

          {/* QR Detected State */}
          <AnimatePresence mode="wait">
            {scannedCode && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex items-center justify-center bg-emerald-500/90 backdrop-blur-md z-40"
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
                  <p className="text-white font-bold text-2xl mb-2 tracking-tight">Code Captured</p>
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 rounded-full border border-white/30 backdrop-blur-sm">
                    <span className="text-xs font-semibold text-white tracking-wide truncate max-w-[200px]">Data: {scannedCode}</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Actions */}
        <div className={`p-6 flex gap-4 shrink-0 relative z-50 ${inline ? 'bg-slate-900 border-t border-slate-800' : 'bg-white md:p-8'}`}>
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className={`flex-1 py-4 sm:py-5 rounded-xl font-bold text-sm transition-all active:scale-95 flex items-center justify-center gap-2 ${inline ? 'bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white' : 'bg-gray-50 border border-gray-200 text-gray-600 hover:bg-gray-100'}`}
          >
            <XIcon className="w-4 h-4" /> Cancel
          </button>
          <button
            onClick={startCamera}
            disabled={!scannedCode && hasPermission === true}
            className={`flex-[2] py-4 sm:py-5 rounded-xl text-white font-bold text-sm transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed group shadow-md flex items-center justify-center gap-3 ${inline ? 'bg-blue-600 hover:bg-blue-500 shadow-blue-500/20' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/10'}`}
          >
            <ActivityIcon className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
            <span className="truncate">Rescan QR</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
