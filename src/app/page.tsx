import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Shield, Camera, FileText, CheckCircle } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight mb-4">
          eKYC - Xác minh danh tính điện tử
        </h1>
        <p className="text-xl text-muted-foreground">
          Quy trình xác minh danh tính nhanh chóng, an toàn và thuận tiện
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 mb-12">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Bảo mật cao
            </CardTitle>
            <CardDescription>
              Sử dụng công nghệ mã hóa tiên tiến để bảo vệ thông tin cá nhân
            </CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Camera className="h-5 w-5 text-primary" />
              Xác minh liveness
            </CardTitle>
            <CardDescription>
              Kiểm tra người thật thông qua camera và AI
            </CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              OCR tự động
            </CardTitle>
            <CardDescription>
              Trích xuất thông tin từ giấy tờ tùy thân một cách tự động
            </CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-primary" />
              Kết quả nhanh
            </CardTitle>
            <CardDescription>
              Nhận kết quả xác minh trong thời gian ngắn
            </CardDescription>
          </CardHeader>
        </Card>
      </div>

      <div className="text-center">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle>Bắt đầu ngay</CardTitle>
            <CardDescription>
              Hoàn thành xác minh danh tính chỉ trong vài phút
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/ekyc/start">
              <Button size="lg" className="w-full">
                Bắt đầu eKYC
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
