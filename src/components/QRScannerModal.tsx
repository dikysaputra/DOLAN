import React, { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Camera, QrCode, X } from 'lucide-react';

interface QRScannerModalProps {
  open: boolean;
  onClose: () => void;
  onDetected: (code: string) => void;
}

interface BarcodeDetectorLike {
  detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue?: string }>>;
}

declare global {
  interface Window {
    BarcodeDetector?: new (options?: { formats?: string[] }) => BarcodeDetectorLike;
  }
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({ open, onClose, onDetected }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    if (!open) return;

    let stream: MediaStream | null = null;
    let rafId = 0;
    let cancelled = false;

    const extractRoomCode = (raw: string): string | null => {
      const digits = raw.replace(/\D/g, '');
      if (digits.length >= 6) {
        return digits.slice(0, 6);
      }
      return null;
    };

    const startCamera = async () => {
      setCameraError(null);
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Browser tidak mendukung akses kamera. Gunakan input manual atau simulasi QR di bawah.');
        return;
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setScanning(true);
        }

        const detector = window.BarcodeDetector
          ? new window.BarcodeDetector({ formats: ['qr_code'] })
          : null;

        const tick = async () => {
          if (cancelled) return;
          const video = videoRef.current;
          const canvas = canvasRef.current;

          if (video && video.readyState >= 2 && canvas) {
            if (detector) {
              try {
                const results = await detector.detect(video);
                for (const item of results) {
                  if (item.rawValue) {
                    const code = extractRoomCode(item.rawValue);
                    if (code) {
                      onDetected(code);
                      return;
                    }
                  }
                }
              } catch {
                // Fallback to jsQR below
              }
            }

            const width = video.videoWidth || 320;
            const height = video.videoHeight || 240;
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            if (ctx) {
              ctx.drawImage(video, 0, 0, width, height);
              const imageData = ctx.getImageData(0, 0, width, height);
              const qr = jsQR(imageData.data, width, height, {
                inversionAttempts: 'dontInvert',
              });
              if (qr?.data) {
                const code = extractRoomCode(qr.data);
                if (code) {
                  onDetected(code);
                  return;
                }
              }
            }
          }

          rafId = window.requestAnimationFrame(tick);
        };

        rafId = window.requestAnimationFrame(tick);
      } catch {
        setCameraError(
          'Izin kamera tidak tersedia atau kamera tidak ditemukan. Kamu tetap bisa mencoba simulasi pindai QR atau ketik kode manual.'
        );
      }
    };

    startCamera();

    return () => {
      cancelled = true;
      setScanning(false);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (stream) stream.getTracks().forEach((track) => track.stop());
    };
  }, [open, onDetected]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
    >
      <div className="w-full max-w-[398px] rounded-3xl bg-[#16163F] border border-white/15 p-5 text-white shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#2F5FE8]/25 text-[#A5B4FC] flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h2 id="qr-modal-title" className="font-display font-bold text-base">
                Pindai QR Smartboard
              </h2>
              <p className="text-xs text-slate-300">Arahkan kamera ke kode QR di papan kelas</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-slate-300 hover:bg-white/10"
            aria-label="Tutup pemindai QR"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#0B0B24] border border-white/10 flex items-center justify-center">
          <video ref={videoRef} playsInline muted className="w-full h-full object-cover" />
          <canvas ref={canvasRef} className="hidden" />

          {!cameraError && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="w-44 h-44 rounded-2xl border-2 border-[#5EEAD4] shadow-[0_0_0_9999px_rgba(11,11,36,0.45)]" />
            </div>
          )}

          {cameraError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center">
              <Camera className="w-9 h-9 text-slate-400 mb-2" />
              <p className="text-xs text-slate-300 leading-relaxed">{cameraError}</p>
            </div>
          )}

          {scanning && !cameraError && (
            <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 text-[11px] font-medium bg-[#0F0F2E]/80 text-[#5EEAD4] px-3 py-1 rounded-full">
              Mencari kode QR...
            </span>
          )}
        </div>

        <div className="mt-4 space-y-2">
          <p className="text-[11px] text-slate-400">Simulasi cepat QR smartboard untuk demo:</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onDetected('482913')}
              className="min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 px-3 py-2 text-xs font-semibold text-[#FDBA74] transition-colors"
            >
              QR 482 913 · Speed Clash
            </button>
            <button
              type="button"
              onClick={() => onDetected('731504')}
              className="min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 px-3 py-2 text-xs font-semibold text-[#5EEAD4] transition-colors"
            >
              QR 731 504 · Rebut Sawah
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 text-sm font-medium text-slate-200 transition-colors"
          >
            Ketik kode manual
          </button>
        </div>
      </div>
    </div>
  );
};
