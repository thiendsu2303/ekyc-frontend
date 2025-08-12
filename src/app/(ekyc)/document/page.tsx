'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Stepper } from '@/components/Stepper';
import { Dropzone } from '@/components/Dropzone';
import { useEkycStore, useEkycSession, useEkycDocumentType } from '@/store/useEkycStore';
import { usePresignedUpload } from '@/hooks/usePresignedUpload';
import { apiClient } from '@/lib/apiClient';
import { ArrowRight, ArrowLeft } from 'lucide-react';

export default function DocumentPage() {
  const router = useRouter();
  const sessionId = useEkycSession();
  const documentType = useEkycDocumentType();
  const { setDocKey, setDocumentType, nextStep } = useEkycStore();
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedType, setSelectedType] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);

  const steps = ['Giấy tờ', 'Selfie', 'Liveness', 'Kết quả'];

  const { upload, isUploading: isPresignedUploading, progress, error } = usePresignedUpload({
    onSuccess: (key) => {
      setDocKey(key);
      nextStep();
      router.push('/ekyc/selfie');
    },
    onError: (error) => {
      console.error('Upload error:', error);
    },
  });

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
  };

  const handleTypeChange = (type: string) => {
    setSelectedType(type);
    setDocumentType(type);
  };

  const handleUpload = async () => {
    if (!selectedFile || !selectedType || !sessionId) return;

    setIsUploading(true);
    
    try {
      await upload(
        selectedFile,
        `/api/v1/ekyc/${sessionId}/document?action=PRESIGN`,
        `/api/v1/ekyc/${sessionId}/document`,
        { type: selectedType }
      );
    } catch (err) {
      console.error('Upload failed:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleBack = () => {
    router.push('/ekyc/start');
  };

  if (!sessionId) {
    router.push('/ekyc/start');
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-4">
          Tải lên giấy tờ
        </h1>
        <p className="text-lg text-muted-foreground">
          Vui lòng tải lên ảnh giấy tờ tùy thân của bạn
        </p>
      </div>

      <div className="mb-8">
        <Stepper currentStep={0} steps={steps} />
      </div>

      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Chọn loại giấy tờ</CardTitle>
          <CardDescription>
            Chọn loại giấy tờ bạn muốn tải lên
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium">Loại giấy tờ</label>
            <Select value={selectedType} onValueChange={handleTypeChange}>
              <SelectTrigger>
                <SelectValue placeholder="Chọn loại giấy tờ" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ID_CARD">Chứng minh nhân dân</SelectItem>
                <SelectItem value="PASSPORT">Hộ chiếu</SelectItem>
                <SelectItem value="DRIVER_LICENSE">Giấy phép lái xe</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Tải lên ảnh</label>
            <Dropzone
              onFileSelect={handleFileSelect}
              accept="image/*"
              maxSize={10 * 1024 * 1024} // 10MB
            />
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          <div className="flex justify-between pt-4">
            <Button variant="outline" onClick={handleBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Quay lại
            </Button>
            
            <Button
              onClick={handleUpload}
              disabled={!selectedFile || !selectedType || isUploading || isPresignedUploading}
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
        </CardContent>
      </Card>
    </div>
  );
}
