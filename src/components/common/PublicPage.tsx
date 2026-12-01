import Link from 'next/link';
import { SITE_NAME } from '@/lib/site';

/** The frame of the public text pages: a way home and one glass panel under an `h1`. */
export function PublicPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <div aria-hidden className="glass-scene fixed inset-0 -z-10" />

      <main className="max-w-3xl mx-auto px-4 py-10">
        <Link href="/" className="text-sm font-semibold text-blue-600 hover:underline">
          ← {SITE_NAME}
        </Link>

        <article className="glass rounded-3xl p-6 md:p-8 mt-4 text-slate-600">
          <h1 className="font-display font-extrabold text-3xl text-slate-900 mb-4">{title}</h1>
          {children}
        </article>
      </main>
    </>
  );
}
