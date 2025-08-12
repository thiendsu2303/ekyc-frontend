'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Stepper } from '@/components/Stepper';
import { CameraCapture } from '@/components/CameraCapture';
import { useEkycStore, useEkycSession } from '@/store/useEkycStore';
import { usePresignedUpload } from '@/hooks/usePresignedUpload';
import { ArrowRight, ArrowLeft } from 'lucide-react';

export default function SelfiePage() {
  const router = useRouter();
  const sessionId = useEkycSession();
  const { setSelfieKey, nextStep } = useEkycStore();
  
  const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const steps = ['Giấy tờ', 'Selfie', 'Liveness', 'Kết quả'];

  const { upload, isUploading: isPresignedUploading, progress, error } = usePresignedUpload({
    onSuccess: (key) => {
      setSelfieKey(key);
      nextStep();
      router.push('/ekyc/liveness');
    },
    onError: (error) => {
      console.error('Upload error:', error);
    },
  });

  const handleCapture = (blob: Blob) => {
    setCapturedBlob(blob);
  };

  const handleUpload = async () => {
    if (!capturedBlob || !sessionId) return;

    setIsUploading(true);
    
    try {
      // Convert blob to file
      const file = new File([capturedBlob], 'selfie.jpg', { type: 'image/jpeg' });
      
      await upload(
        file,
        `/api/v1/ekyc/${sessionId}/selfie?action=PRESIGN`,
        `/api/v1/ekyc/${sessionId}/selfie`
      );
    } catch (err) {
      console.error('Upload failed:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleBack = () => {
    router.push('/ekyc/document');
  };

  const handleSkipLiveness = () => {
    nextStep();
    router.push('/ekyc/review');
  };

  if (!sessionId) {
    router.push('/ekyc/start');
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-4">
          Chụp ảnh chân dung
        </h1>
        <p className="text-lg text-muted-foreground">
          Vui lòng chụp ảnh chân dung rõ ràng để xác minh danh tính
        </p>
      </div>

      <div className="mb-8">
        <Stepper currentStep={1} steps={steps} />
      </div>

      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Chụp ảnh selfie</CardTitle>
          <CardDescription>
            Đảm bảo ánh sáng tốt và nhìn thẳng vào camera
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <CameraCapture onCapture={handleCapture} />

          {error && (
            <p className="text-sm text-destructive text-center">{error}</p>
          )}

          <div className="flex justify-between pt-4">
            <Button variant="outline" onClick={handleBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Quay lại
            </Button>
            
            <div className="flex space-x-2">
              <Button
                variant="outline"
                onClick={handleSkipLiveness}
                disabled={!capturedBlob}
              >
                Bỏ qua Liveness
              </Button>
              
              <Button
                onClick={handleUpload}
                disabled={!capturedBlob || isUploading || isPresignedUploading}
                className="min-w-[120px]"
              >
                {isUploading || isPresignedUploading ? (
                  `Đang tải lên... ${progress}%`
                ) : (
                  <>
                    Tiếp theo
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
