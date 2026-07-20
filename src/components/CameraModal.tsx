import { useState, useEffect, useRef } from 'react';
import { Camera, RefreshCw, X, Check } from 'lucide-react';
import { compressImage } from '../utils/image';

interface CameraModalProps {
  onCapture: (base64Data: string) => void;
  onClose: () => void;
  title: string;
}

export default function CameraModal({ onCapture, onClose, title }: CameraModalProps) {
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cameraLoading, setCameraLoading] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);

  // Enumerate cameras
  useEffect(() => {
    async function getCameras() {
      try {
        // Request initial permission to enumerate devices properly
        await navigator.mediaDevices.getUserMedia({ video: true });
        const deviceList = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = deviceList.filter(d => d.kind === 'videoinput');
        setDevices(videoDevices);
        
        if (videoDevices.length > 0) {
          // Prefer back/environment camera for inspection if available
          const backCamera = videoDevices.find(d => 
            d.label.toLowerCase().includes('back') || 
            d.label.toLowerCase().includes('rear') || 
            d.label.toLowerCase().includes('environment')
          );
          setSelectedDeviceId(backCamera ? backCamera.deviceId : videoDevices[0].deviceId);
        }
      } catch (err: any) {
        console.error('Error listing cameras:', err);
        setError('Camera permission denied or camera not available. Please allow access.');
      }
    }
    getCameras();
  }, []);

  // Start video stream when device ID changes
  useEffect(() => {
    if (!selectedDeviceId) return;
    
    let activeStream: MediaStream | null = null;
    setCameraLoading(true);
    
    async function startStream() {
      try {
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
        }
        
        const constraints: MediaStreamConstraints = {
          video: {
            deviceId: { exact: selectedDeviceId },
            width: { ideal: 1280 },
            height: { ideal: 720 }
          }
        };
        
        activeStream = await navigator.mediaDevices.getUserMedia(constraints);
        setStream(activeStream);
        
        if (videoRef.current) {
          videoRef.current.srcObject = activeStream;
        }
        setError(null);
      } catch (err: any) {
        console.error('Error starting video stream:', err);
        // Fallback constraint if ideal resolution fails
        try {
          activeStream = await navigator.mediaDevices.getUserMedia({
            video: { deviceId: { exact: selectedDeviceId } }
          });
          setStream(activeStream);
          if (videoRef.current) {
            videoRef.current.srcObject = activeStream;
          }
          setError(null);
        } catch (fallbackErr: any) {
          setError(`Could not access this camera: ${fallbackErr.message || fallbackErr}`);
        }
      } finally {
        setCameraLoading(false);
      }
    }
    
    startStream();
    
    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [selectedDeviceId]);

  const captureSnapshot = async () => {
    if (!videoRef.current) return;
    
    try {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      // Draw frame to canvas
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      
      // Compress immediately using helper
      const compressed = await compressImage(dataUrl);
      setCapturedPhoto(compressed);
    } catch (err: any) {
      console.error('Failed to capture photo:', err);
      setError('Error taking photo snapshot.');
    }
  };

  const confirmPhoto = () => {
    if (capturedPhoto) {
      onCapture(capturedPhoto);
    }
  };

  const retakePhoto = () => {
    setCapturedPhoto(null);
  };

  const switchCamera = () => {
    if (devices.length <= 1) return;
    const currentIndex = devices.findIndex(d => d.deviceId === selectedDeviceId);
    const nextIndex = (currentIndex + 1) % devices.length;
    setSelectedDeviceId(devices[nextIndex].deviceId);
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-emerald-400" />
            <h3 className="font-semibold text-sm tracking-wide uppercase">{title}</h3>
          </div>
          <button 
            type="button" 
            onClick={onClose}
            className="p-1 hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Camera / Preview Area */}
        <div className="relative bg-black flex-1 flex items-center justify-center min-h-[300px] overflow-hidden">
          {error ? (
            <div className="p-6 text-center text-rose-400 text-sm max-w-md">
              <p className="font-semibold mb-2">Camera Access Error</p>
              <p className="text-xs text-slate-400 mb-4">{error}</p>
              <div className="flex justify-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-medium transition-colors"
                >
                  Close Camera
                </button>
              </div>
            </div>
          ) : capturedPhoto ? (
            /* Capturing Preview */
            <img 
              src={capturedPhoto} 
              alt="Snapshot preview" 
              className="w-full h-full object-contain max-h-[50vh]"
            />
          ) : (
            /* Live Camera stream */
            <div className="relative w-full h-full flex items-center justify-center max-h-[50vh]">
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted
                className="w-full h-full object-contain bg-black"
              />
              {cameraLoading && (
                <div className="absolute inset-0 bg-slate-950/60 flex items-center justify-center text-slate-300 gap-2">
                  <RefreshCw className="w-5 h-5 animate-spin text-emerald-400" />
                  <span className="text-xs font-mono">Initializing lens...</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="p-6 bg-slate-950 border-t border-slate-900 flex flex-col gap-4">
          {/* Device Selection (only show when multiple cameras are found and stream is active) */}
          {devices.length > 1 && !capturedPhoto && !error && (
            <div className="flex items-center justify-between gap-3 text-xs bg-slate-900/60 p-2 rounded-lg border border-slate-800">
              <span className="text-slate-400 font-medium">Select Source Camera:</span>
              <select
                value={selectedDeviceId}
                onChange={(e) => setSelectedDeviceId(e.target.value)}
                className="bg-slate-950 text-emerald-400 border border-slate-800 rounded px-2 py-1 focus:outline-none focus:border-emerald-500 font-mono text-[11px]"
              >
                {devices.map((device, idx) => (
                  <option key={device.deviceId} value={device.deviceId}>
                    {device.label || `Camera ${idx + 1}`}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-center gap-4">
            {capturedPhoto ? (
              <>
                <button
                  type="button"
                  onClick={retakePhoto}
                  className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-sm font-semibold flex items-center gap-2 transition-all shadow-md active:scale-95"
                >
                  <RefreshCw className="w-4 h-4" />
                  Retake
                </button>
                <button
                  type="button"
                  onClick={confirmPhoto}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-semibold flex items-center gap-2 transition-all shadow-lg active:scale-95 shadow-emerald-950/40"
                >
                  <Check className="w-4 h-4" />
                  Use Photo
                </button>
              </>
            ) : (
              !error && (
                <>
                  {devices.length > 1 && (
                    <button
                      type="button"
                      onClick={switchCamera}
                      className="p-3 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-full transition-colors"
                      title="Switch Camera"
                    >
                      <RefreshCw className="w-5 h-5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={captureSnapshot}
                    disabled={cameraLoading}
                    className="w-16 h-16 bg-white rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-transform disabled:opacity-50 disabled:scale-100 shadow-xl border-4 border-slate-800"
                    title="Capture Photo"
                  >
                    <div className="w-10 h-10 bg-slate-900 rounded-full hover:bg-emerald-600 transition-colors" />
                  </button>
                  <div className="w-11" /> {/* Spacer to align button */}
                </>
              )
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
