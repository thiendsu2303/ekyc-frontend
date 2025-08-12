'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Stepper } from '@/components/Stepper';
import { useEkycStore, useEkycSession } from '@/store/useEkycStore';
import { usePollingStatus } from '@/hooks/usePollingStatus';
import { getStatusColor, getStatusText, formatDate } from '@/lib/utils';
import { CheckCircle, XCircle, Clock, AlertCircle, Home } from 'lucide-react';

export default function ReviewPage() {
  const router = useRouter();
  const sessionId = useEkycSession();
  const { reset } = useEkycStore();

  const {
    status,
    error,
    isLoading,
    isPolling,
    isFinalStatus,
    startPolling,
    stopPolling,
  } = usePollingStatus({
    sessionId: sessionId || '',
    enabled: !!sessionId,
    interval: 3000,
  });

  useEffect(() => {
    if (sessionId) {
      startPolling();
    }
  }, [sessionId, startPolling]);

  useEffect(() => {
    if (isFinalStatus) {
      stopPolling();
    }
  }, [isFinalStatus, stopPolling]);

  const handleGoHome = () => {
    reset();
    router.push('/');
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return <CheckCircle className="h-8 w-8 text-green-500" />;
      case 'REJECTED':
        return <XCircle className="h-8 w-8 text-red-500" />;
      case 'UNDER_REVIEW':
        return <Clock className="h-8 w-8 text-blue-500" />;
      default:
        return <AlertCircle className="h-8 w-8 text-yellow-500" />;
    }
  };

  if (!sessionId) {
    router.push('/ekyc/start');
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-4">
          Kết quả xác minh
        </h1>
        <p className="text-lg text-muted-foreground">
          Đang xử lý thông tin của bạn
        </p>
      </div>

      <div className="mb-8">
        <Stepper currentStep={3} steps={['Giấy tờ', 'Selfie', 'Liveness', 'Kết quả']} />
      </div>

      <Card className="max-w-2xl mx-auto">
        <CardHeader className="text-center">
          {status ? (
            <>
              {getStatusIcon(status.status)}
              <CardTitle className="text-2xl">
                {getStatusText(status.status)}
              </CardTitle>
              <CardDescription>
                Phiên làm việc: {status.id}
              </CardDescription>
            </>
          ) : (
            <>
              <Clock className="h-8 w-8 text-blue-500 mx-auto mb-2" />
              <CardTitle className="text-2xl">Đang xử lý</CardTitle>
              <CardDescription>
                Vui lòng chờ trong khi chúng tôi xử lý thông tin của bạn
              </CardDescription>
            </>
          )}
        </CardHeader>

        <CardContent className="space-y-6">
          {isLoading && (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-muted-foreground">Đang tải thông tin...</p>
            </div>
          )}

          {error && (
            <div className="text-center py-4">
              <p className="text-destructive">Lỗi: {error}</p>
              <Button
                variant="outline"
                onClick={() => window.location.reload()}
                className="mt-2"
              >
                Thử lại
              </Button>
            </div>
          )}

          {status && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">Trạng thái</p>
                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(status.status)}`}>
                    {getStatusText(status.status)}
                  </span>
                </div>
                
                {status.score && (
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">Điểm số</p>
                    <p className="text-2xl font-bold text-primary">{status.score}</p>
                  </div>
                )}
              </div>

              {status.ocrFields && (
                <div className="space-y-2">
                  <h4 className="font-medium">Thông tin OCR</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {Object.entries(status.ocrFields).map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span className="text-muted-foreground">{key}:</span>
                        <span className="font-medium">{String(value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {status.faceScore && (
                <div className="space-y-2">
                  <h4 className="font-medium">Điểm Face Recognition</h4>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(status.faceScore / 100) * 100}%` }}
                    />
                  </div>
                  <p className="text-sm text-muted-foreground">{status.faceScore}/100</p>
                </div>
              )}

              {status.livenessScore && (
                <div className="space-y-2">
                  <h4 className="font-medium">Điểm Liveness</h4>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(status.livenessScore / 100) * 100}%` }}
                    />
                  </div>
                  <p className="text-sm text-muted-foreground">{status.livenessScore}/100</p>
                </div>
              )}

              <div className="text-sm text-muted-foreground space-y-1">
                <p>Tạo lúc: {formatDate(status.createdAt)}</p>
                <p>Cập nhật: {formatDate(status.updatedAt)}</p>
              </div>
            </div>
          )}

          {!isFinalStatus && isPolling && (
            <div className="text-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
              <p className="text-sm text-muted-foreground">Đang kiểm tra trạng thái...</p>
            </div>
          )}

          <div className="pt-4 border-t">
            <Button
              onClick={handleGoHome}
              className="w-full"
              size="lg"
            >
              <Home className="h-4 w-4 mr-2" />
              Về trang chủ
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
