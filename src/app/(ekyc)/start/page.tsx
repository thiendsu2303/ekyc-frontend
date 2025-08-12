'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Stepper } from '@/components/Stepper';
import { useEkycStore } from '@/store/useEkycStore';
import { apiClient } from '@/lib/apiClient';
import { Shield, Camera, FileText, CheckCircle } from 'lucide-react';

export default function StartPage() {
  const router = useRouter();
  const { setSession } = useEkycStore();
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const steps = ['Giấy tờ', 'Selfie', 'Liveness', 'Kết quả'];

  const handleStartEkyc = async () => {
    setIsCreating(true);
    setError(null);

    try {
      const response = await apiClient.createSession();
      
      if (response.error) {
        setError(response.error);
        return;
      }

      if (response.data?.sessionId) {
        setSession(response.data.sessionId);
        router.push('/ekyc/document');
      } else {
        setError('Không thể tạo phiên làm việc');
      }
    } catch (err) {
      setError('Có lỗi xảy ra khi tạo phiên làm việc');
      console.error('Session creation error:', err);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-4">
          Bắt đầu eKYC
        </h1>
        <p className="text-lg text-muted-foreground">
          Vui lòng làm theo các bước để hoàn thành xác minh danh tính
        </p>
      </div>

      <div className="mb-8">
        <Stepper currentStep={0} steps={steps} />
      </div>

      <div className="grid md:grid-cols-2 gap-8 mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Bước 1: Tải lên giấy tờ
            </CardTitle>
            <CardDescription>
              Tải lên ảnh giấy tờ tùy thân của bạn (CMND, Hộ chiếu, GPLX)
            </CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Camera className="h-5 w-5 text-primary" />
              Bước 2: Chụp selfie
            </CardTitle>
            <CardDescription>
              Chụp ảnh chân dung rõ ràng để xác minh danh tính
            </CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Bước 3: Kiểm tra liveness
            </CardTitle>
            <CardDescription>
              Thực hiện các động tác để xác minh bạn là người thật
            </CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-primary" />
              Bước 4: Kết quả
            </CardTitle>
            <CardDescription>
              Nhận kết quả xác minh và điểm số đánh giá
            </CardDescription>
          </CardHeader>
        </Card>
      </div>

      <div className="text-center">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle>Bắt đầu ngay</CardTitle>
            <CardDescription>
              Nhấn nút bên dưới để bắt đầu quá trình xác minh
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={handleStartEkyc}
              disabled={isCreating}
              size="lg"
              className="w-full"
            >
              {isCreating ? 'Đang tạo phiên làm việc...' : 'Bắt đầu eKYC'}
            </Button>
            
            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
