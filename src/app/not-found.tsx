import type { Metadata } from 'next';
import Link from 'next/link';
import { APP_URL, SITE_NAME } from '@/lib/site';

export const metadata: Metadata = { title: 'Không tìm thấy trang' };

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="font-display font-extrabold text-3xl text-slate-900">Không tìm thấy trang</h1>
      <p className="text-slate-600">Đường dẫn này không tồn tại hoặc đã được đổi.</p>
      <Link href="/" className="font-semibold text-blue-600 hover:underline">
        Trang chủ {SITE_NAME}
      </Link>
      <Link href={APP_URL} className="font-semibold text-blue-600 hover:underline">
        Vào app học từ vựng
      </Link>
    </main>
  );
}
