'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Stepper } from '@/components/Stepper';
import { CameraCapture } from '@/components/CameraCapture';
import { useEkycStore, useEkycSession } from '@/store/useEkycStore';
import { usePresignedUpload } from '@/hooks/usePresignedUpload';
import { ArrowRight, ArrowLeft, CheckCircle } from 'lucide-react';

export default function LivenessPage() {
  const router = useRouter();
  const sessionId = useEkycSession();
  const { setLiveKey, nextStep } = useEkycStore();
  
  const [capturedFrames, setCapturedFrames] = useState<Blob[]>([]);
  const [currentInstruction, setCurrentInstruction] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const steps = ['Giấy tờ', 'Selfie', 'Liveness', 'Kết quả'];

  const instructions = [
    'Nhìn thẳng vào camera',
    'Quay đầu sang trái',
    'Quay đầu sang phải',
    'Chớp mắt',
    'Mỉm cười'
  ];

  const { upload, isUploading: isPresignedUploading, progress, error } = usePresignedUpload({
    onSuccess: (key) => {
      setLiveKey(key);
      nextStep();
      router.push('/ekyc/review');
    },
    onError: (error) => {
      console.error('Upload error:', error);
    },
  });

  const handleCapture = (blob: Blob) => {
    if (capturedFrames.length < 5) {
      setCapturedFrames(prev => [...prev, blob]);
      if (currentInstruction < instructions.length - 1) {
        setCurrentInstruction(prev => prev + 1);
      }
    }
  };

  const handleUpload = async () => {
    if (capturedFrames.length < 3 || !sessionId) return;

    setIsUploading(true);
    
    try {
      // For demo purposes, we'll upload the first frame
      // In production, you might want to upload all frames or create a zip
      const firstFrame = capturedFrames[0];
      const file = new File([firstFrame], 'liveness.jpg', { type: 'image/jpeg' });
      
      await upload(
        file,
        `/api/v1/ekyc/${sessionId}/liveness?action=PRESIGN`,
        `/api/v1/ekyc/${sessionId}/liveness`
      );
    } catch (err) {
      console.error('Upload failed:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleBack = () => {
    router.push('/ekyc/selfie');
  };

  const handleSkip = () => {
    nextStep();
    router.push('/ekyc/review');
  };

  const resetFrames = () => {
    setCapturedFrames([]);
    setCurrentInstruction(0);
  };

  if (!sessionId) {
    router.push('/ekyc/start');
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-4">
          Kiểm tra Liveness
        </h1>
        <p className="text-lg text-muted-foreground">
          Thực hiện các động tác để xác minh bạn là người thật
        </p>
      </div>

      <div className="mb-8">
        <Stepper currentStep={2} steps={steps} />
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Camera</CardTitle>
            <CardDescription>
              {capturedFrames.length < 5 ? (
                `Hướng dẫn: ${instructions[currentInstruction]}`
              ) : (
                'Đã chụp đủ frames'
              )}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CameraCapture onCapture={handleCapture} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Frames đã chụp</CardTitle>
            <CardDescription>
              {capturedFrames.length}/5 frames
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {capturedFrames.map((frame, index) => (
                <div key={index} className="relative">
                  <img
                    src={URL.createObjectURL(frame)}
                    alt={`Frame ${index + 1}`}
                    className="w-full h-20 object-cover rounded border"
                  />
                  <CheckCircle className="absolute top-1 right-1 h-4 w-4 text-green-500 bg-white rounded-full" />
                </div>
              ))}
            </div>

            {capturedFrames.length > 0 && (
              <Button
                variant="outline"
                onClick={resetFrames}
                size="sm"
                className="w-full"
              >
                Chụp lại tất cả
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      {error && (
        <div className="mt-4 text-center">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      <div className="flex justify-between mt-8">
        <Button variant="outline" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Quay lại
        </Button>
        
        <div className="flex space-x-2">
          <Button
            variant="outline"
            onClick={handleSkip}
          >
            Bỏ qua
          </Button>
          
          <Button
            onClick={handleUpload}
            disabled={capturedFrames.length < 3 || isUploading || isPresignedUploading}
            className="min-w-[120px]"
          >
            {isUploading || isPresignedUploading ? (
              `Đang tải lên... ${progress}%`
            ) : (
              <>
                Hoàn thành
                <ArrowRight className="h-4 w-4 ml-2" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
