import Link from "next/link";
import { cacheLife } from "next/cache";
import { RedLogo } from "@/components/red-logo";

const LINKS = [
  { label: "Главная", href: "/" },
  { label: "Сериалы", href: "/#series" },
  { label: "Новинки", href: "/#new" },
  { label: "Жанры", href: "/#genres" },
];

export async function SiteFooter() {
  "use cache";
  cacheLife("days");
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-white/[0.06] bg-[#0d0d0d]">
      <div className="mx-auto w-full max-w-[1800px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <RedLogo className="text-2xl" />
            <p className="mt-4 text-[13px] leading-relaxed text-white/45">
              Сериалы, которые хочется смотреть без остановки. Премьеры,
              новые сезоны и любимые истории — в одном месте.
            </p>
            <div className="mt-5 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-white/60">
                <span className="size-1.5 rounded-full bg-[#e50914] animate-live" />
                4K HDR
              </span>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-white/60">
                Dolby Atmos
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-12 gap-y-3 text-[13px] sm:grid-cols-3">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-white/50 transition-colors hover:text-white"
              >
                {link.label}
              </Link>
            ))}
            <span className="text-white/30">Помощь</span>
            <span className="text-white/30">Конфиденциальность</span>
            <span className="text-white/30">Условия</span>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/[0.05] pt-6 text-[11px] text-white/30 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} RED Series. Все права защищены.</p>
          <p className="tracking-[0.14em] uppercase">Сделано с любовью к кино</p>
        </div>
      </div>
    </footer>
  );
}
