# eKYC Frontend

Ứng dụng frontend eKYC được xây dựng bằng Next.js 14+ với App Router, TypeScript và TailwindCSS.

## Tính năng

- **eKYC Flow**: Tạo session → Upload giấy tờ → Chụp selfie → Liveness check → Review kết quả
- **Admin Console**: Quản lý sessions, approve/reject hồ sơ
- **Internationalization**: Hỗ trợ tiếng Việt và tiếng Anh
- **Responsive Design**: Giao diện tương thích mọi thiết bị
- **Dark/Light Mode**: Chuyển đổi theme
- **Form Validation**: Sử dụng React Hook Form + Zod
- **State Management**: Zustand cho local state, TanStack Query cho server state

## Cài đặt

1. Clone repository:
```bash
git clone <repository-url>
cd ekyc-frontend
```

2. Cài đặt dependencies:
```bash
pnpm install
# hoặc
npm install
# hoặc
yarn install
```

3. Tạo file môi trường:
```bash
cp env.example .env.local
```

4. Cập nhật biến môi trường trong `.env.local`:
```env
NEXT_PUBLIC_API_BASE=http://localhost:8080
```

## Chạy dự án

### Development
```bash
pnpm dev
# hoặc
npm run dev
# hoặc
yarn dev
```

Ứng dụng sẽ chạy tại: http://localhost:3000

### Build Production
```bash
pnpm build
pnpm start
```

## Cấu trúc dự án

```
src/
├── app/                    # App Router pages
│   ├── (ekyc)/           # eKYC flow routes
│   ├── admin/            # Admin console
│   └── layout.tsx        # Root layout
├── components/            # Reusable UI components
├── lib/                   # Utilities, API client, validators
├── store/                 # Zustand stores
├── hooks/                 # Custom React hooks
└── i18n/                 # Internationalization
```

## API Endpoints

- `POST /api/v1/ekyc/session` - Tạo session mới
- `POST /api/v1/ekyc/{id}/document?action=PRESIGN` - Lấy presigned URL cho document
- `POST /api/v1/ekyc/{id}/document` - Xác nhận document upload
- `POST /api/v1/ekyc/{id}/selfie?action=PRESIGN` - Lấy presigned URL cho selfie
- `POST /api/v1/ekyc/{id}/selfie` - Xác nhận selfie upload
- `GET /api/v1/ekyc/{id}/status` - Lấy trạng thái session
- `GET /api/v1/admin/sessions` - Danh sách sessions (admin)
- `POST /api/v1/admin/sessions/{id}/decision` - Quyết định approve/reject

## Công nghệ sử dụng

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS + shadcn/ui
- **Forms**: React Hook Form + Zod
- **State Management**: Zustand + TanStack Query
- **Internationalization**: next-intl
- **UI Components**: Radix UI primitives
- **Icons**: Lucide React

## Scripts

- `pnpm dev` - Chạy development server
- `pnpm build` - Build production
- `pnpm start` - Chạy production server
- `pnpm lint` - Kiểm tra ESLint
- `pnpm type-check` - Kiểm tra TypeScript
