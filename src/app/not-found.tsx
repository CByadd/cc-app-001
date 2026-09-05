import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="text-center space-y-8 max-w-xl">
        <div className="text-[200px] font-serif text-primary/20 leading-none select-none">404</div>
        <h1 className="text-4xl md:text-5xl font-serif tracking-widest">Page Not Found</h1>
        <p className="text-gray-400 tracking-widest text-sm max-w-md mx-auto">
          This page does not exist or has been moved. Please navigate back to our collection.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
          <Link
            href="/"
            className="bg-foreground text-white px-10 py-4 text-xs tracking-[0.3em] hover:bg-primary transition-all duration-500 font-bold"
          >
            Return Home
          </Link>
          <Link
            href="/shop"
            className="border border-foreground text-foreground px-10 py-4 text-xs tracking-[0.3em] hover:bg-foreground hover:text-white transition-all duration-500 font-bold"
          >
            Browse Collection
          </Link>
        </div>
      </div>
    </main>
  );
}
