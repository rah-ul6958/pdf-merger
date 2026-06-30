import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-background via-background to-primary/5 px-4 py-12">
      <Link
        href="/"
        className="absolute left-4 top-4 flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground sm:left-8 sm:top-8"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to home
      </Link>

      <div className="mb-8">
        <Link href="/" className="flex items-center gap-2">
          <svg
            viewBox="0 0 32 32"
            className="h-10 w-10"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect width="32" height="32" rx="8" className="fill-purple-600" />
            <path
              d="M8 8h10l6 6v10a2 2 0 01-2 2H8a2 2 0 01-2-2V10a2 2 0 012-2z"
              className="fill-white"
              opacity="0.9"
            />
            <path d="M18 8v6h6" className="fill-white/60" />
            <path
              d="M10 18h12M10 22h8"
              className="stroke-purple-600"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          <span className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-violet-600 bg-clip-text text-transparent">
            PDFTools Pro
          </span>
        </Link>
      </div>

      {children}
    </div>
  );
}
