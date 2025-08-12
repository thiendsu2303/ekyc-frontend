import { useState, useRef, useCallback, useEffect } from 'react';
import { Camera, RotateCcw, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface CameraCaptureProps {
  onCapture: (blob: Blob) => void;
  className?: string;
}

export function CameraCapture({ onCapture, className }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);

  const startCamera = useCallback(async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsCameraActive(true);
      }
    } catch (err) {
      setError('Không thể truy cập camera. Vui lòng kiểm tra quyền truy cập.');
      console.error('Camera access error:', err);
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const captureImage = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    setIsCapturing(true);
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    
    if (!context) return;

    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // Draw video frame to canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Convert to blob
    canvas.toBlob((blob) => {
      if (blob) {
        const imageUrl = URL.createObjectURL(blob);
        setCapturedImage(imageUrl);
        onCapture(blob);
        setIsCapturing(false);
      }
    }, 'image/jpeg', 0.9);
  }, [onCapture]);

  const retake = useCallback(() => {
    setCapturedImage(null);
    if (capturedImage) {
      URL.revokeObjectURL(capturedImage);
    }
  }, [capturedImage]);

  const downloadImage = useCallback(() => {
    if (capturedImage) {
      const link = document.createElement('a');
      link.href = capturedImage;
      link.download = 'selfie.jpg';
      link.click();
    }
  }, [capturedImage]);

  useEffect(() => {
    return () => {
      stopCamera();
      if (capturedImage) {
        URL.revokeObjectURL(capturedImage);
      }
    };
  }, [stopCamera, capturedImage]);

  if (capturedImage) {
    return (
      <div className={cn("flex flex-col items-center space-y-4", className)}>
        <div className="relative">
          <img
            src={capturedImage}
            alt="Captured selfie"
            className="w-full max-w-md rounded-lg border"
          />
        </div>
        <div className="flex space-x-2">
          <Button onClick={retake} variant="outline">
            <RotateCcw className="h-4 w-4 mr-2" />
            Chụp lại
          </Button>
          <Button onClick={downloadImage} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Tải xuống
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col items-center space-y-4", className)}>
      {!isCameraActive ? (
        <div className="text-center">
          <Button onClick={startCamera} size="lg">
            <Camera className="h-5 w-5 mr-2" />
            Bật Camera
          </Button>
        </div>
      ) : (
        <>
          <div className="relative">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full max-w-md rounded-lg border"
            />
            <div className="absolute inset-0 border-2 border-primary rounded-lg pointer-events-none opacity-50" />
          </div>
          
          <div className="flex space-x-2">
            <Button
              onClick={captureImage}
              disabled={isCapturing}
              className="min-w-[120px]"
            >
              {isCapturing ? (
                'Đang chụp...'
              ) : (
                <>
                  <Camera className="h-4 w-4 mr-2" />
                  Chụp ảnh
                </>
              )}
            </Button>
            <Button onClick={stopCamera} variant="outline">
              Tắt Camera
            </Button>
          </div>
        </>
      )}
      
      {error && (
        <p className="text-sm text-destructive text-center max-w-md">{error}</p>
      )}
      
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
