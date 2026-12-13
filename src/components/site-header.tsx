"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Bell,
  ChevronRight,
  Menu,
  Play,
  Search,
  X,
} from "lucide-react";
import { RedLogo } from "@/components/red-logo";
import { useWatchlist } from "@/lib/use-progress";
import { cn } from "@/lib/utils";
import type { SearchEntry } from "@/lib/series";

const NAV = [
  { href: "/", label: "Главная" },
  { href: "/#series", label: "Сериалы" },
  { href: "/#new", label: "Новинки" },
  { href: "/#genres", label: "Жанры" },
];

type Props = {
  index: SearchEntry[];
};

export function SiteHeader({ index }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [panel, setPanel] = useState<"bell" | "profile" | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if ((event.key === "k" || event.key === "K") && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setSearchOpen(true);
      } else if (event.key === "/" && !typing) {
        event.preventDefault();
        setSearchOpen(true);
      } else if (event.key === "Escape") {
        setSearchOpen(false);
        setMenuOpen(false);
        setPanel(null);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const solid = scrolled || menuOpen;

  // Close transient panels when navigating.
  const closePanels = () => {
    setMenuOpen(false);
    setSearchOpen(false);
    setPanel(null);
  };

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-500",
          solid
            ? "border-b border-white/[0.07] bg-[#141414]/95 shadow-[0_10px_40px_rgba(0,0,0,0.55)] backdrop-blur-xl"
            : "border-b border-transparent bg-gradient-to-b from-black/80 via-black/40 to-transparent",
        )}
      >
        <div className="mx-auto flex h-14 w-full max-w-[1800px] items-center gap-4 px-4 sm:h-[68px] sm:px-6 lg:px-10">
          <RedLogo className="text-[22px] sm:text-2xl" />

          <nav className="ml-4 hidden items-center gap-1 lg:flex">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closePanels}
                className="rounded-md px-3 py-2 text-[13.5px] font-medium text-white/70 transition-colors hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => {
                setSearchOpen(true);
                setPanel(null);
              }}
              aria-label="Поиск"
              className="grid size-10 place-items-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white"
            >
              <Search className="size-[19px]" strokeWidth={2.2} />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setPanel(panel === "bell" ? null : "bell")}
                aria-label="Уведомления"
                aria-expanded={panel === "bell"}
                className="relative grid size-10 place-items-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                <Bell className="size-[19px]" strokeWidth={2.2} />
                <span className="absolute top-2 right-2 size-[7px] rounded-full bg-[#e50914] ring-2 ring-[#141414]" />
              </button>
              {panel === "bell" && (
                <NotificationsPanel
                  index={index}
                  onClose={() => setPanel(null)}
                />
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setPanel(panel === "profile" ? null : "profile")}
                aria-label="Профиль"
                aria-expanded={panel === "profile"}
                className="ml-0.5 flex items-center gap-1 rounded-md transition hover:opacity-90"
              >
                <span className="grid size-8 place-items-center rounded-md bg-[linear-gradient(135deg,#e50914_0%,#7a0509_60%,#2a0204_100%)] text-[13px] font-bold text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]">
                  R
                </span>
              </button>
              {panel === "profile" && (
                <ProfilePanel index={index} onClose={() => setPanel(null)} />
              )}
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
              aria-expanded={menuOpen}
              className="grid size-10 place-items-center rounded-full text-white/85 transition hover:bg-white/10 lg:hidden"
            >
              {menuOpen ? (
                <X className="size-5" />
              ) : (
                <Menu className="size-5" />
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="animate-slide-down absolute inset-x-0 top-full h-[calc(100dvh-3.5rem)] overflow-y-auto border-t border-white/[0.06] bg-[#141414] px-4 pt-2 pb-5 sm:h-[calc(100dvh-4.25rem)] lg:hidden">
            <nav className="flex flex-col">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closePanels}
                  className="flex items-center justify-between rounded-xl px-3 py-3.5 text-[15px] font-medium text-white/85 transition hover:bg-white/[0.06] hover:text-white"
                >
                  {item.label}
                  <ChevronRight className="size-4 text-white/30" />
                </Link>
              ))}
            </nav>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setSearchOpen(true);
              }}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-white/[0.07] py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <Search className="size-4" /> Поиск по каталогу
            </button>
          </div>
        )}
      </header>

      {searchOpen && (
        <SearchOverlay index={index} onClose={() => setSearchOpen(false)} />
      )}

      {panel && (
        <button
          type="button"
          aria-label="Закрыть панель"
          tabIndex={-1}
          onClick={() => setPanel(null)}
          className="fixed inset-0 z-40 cursor-default"
        />
      )}
    </>
  );
}

function NotificationsPanel({
  index,
  onClose,
}: {
  index: SearchEntry[];
  onClose: () => void;
}) {
  const items = index.slice(0, 2);

  return (
    <div className="animate-scale-in absolute right-0 top-12 z-50 w-[320px] origin-top-right overflow-hidden rounded-xl border border-white/10 bg-[#181818] shadow-[0_24px_70px_rgba(0,0,0,0.75)]">
      <div className="border-b border-white/[0.07] px-4 py-3">
        <p className="text-sm font-semibold text-white">Уведомления</p>
      </div>
      <ul className="divide-y divide-white/[0.05]">
        {items.length === 0 && (
          <li className="px-4 py-6 text-center text-xs text-white/50">
            Пока нет новостей
          </li>
        )}
        {items.map((item, i) => (
          <li key={item.slug}>
            <Link
              href={`/series/${item.slug}`}
              onClick={onClose}
              className="flex gap-3 px-3 py-3 transition hover:bg-white/[0.05]"
            >
              <div className="relative aspect-[2/3] w-10 shrink-0 overflow-hidden rounded">
                <Image
                  src={item.posterUrl}
                  alt=""
                  fill
                  sizes="40px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[13px] leading-snug font-medium text-white">
                  {i === 0 ? "Новый сезон уже доступен" : "Премьера на RED"}
                </p>
                <p className="truncate text-xs text-white/50">
                  «{item.title}»{item.year ? ` · ${item.year}` : ""}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <div className="bg-white/[0.03] px-4 py-2.5 text-center text-[11px] text-white/40">
        Уведомления RED
      </div>
    </div>
  );
}

function ProfilePanel({
  index,
  onClose,
}: {
  index: SearchEntry[];
  onClose: () => void;
}) {
  const watchlist = useWatchlist();

  const saved = useMemo(
    () => index.filter((entry) => watchlist.includes(entry.slug)),
    [index, watchlist],
  );

  return (
    <div className="animate-scale-in absolute right-0 top-12 z-50 w-[300px] origin-top-right overflow-hidden rounded-xl border border-white/10 bg-[#181818] shadow-[0_24px_70px_rgba(0,0,0,0.75)]">
      <div className="flex items-center gap-3 border-b border-white/[0.07] px-4 py-3.5">
        <span className="grid size-9 place-items-center rounded-md bg-[linear-gradient(135deg,#e50914,#5c0408)] text-sm font-bold">
          R
        </span>
        <div>
          <p className="text-sm font-semibold leading-tight">Мой профиль</p>
          <p className="text-[11px] text-white/45">Зритель RED</p>
        </div>
      </div>
      <div className="px-4 pt-3 pb-1 text-[11px] font-semibold tracking-[0.12em] text-white/35 uppercase">
        Мой список · {saved.length}
      </div>
      <ul className="max-h-64 overflow-y-auto py-1">
        {saved.length === 0 && (
          <li className="px-4 py-4 text-xs text-white/45">
            Добавляйте сериалы в список — они появятся здесь.
          </li>
        )}
        {saved.map((item) => (
          <li key={item.slug}>
            <Link
              href={`/series/${item.slug}`}
              onClick={onClose}
              className="flex items-center gap-3 px-3 py-2 transition hover:bg-white/[0.05]"
            >
              <div className="relative aspect-[2/3] w-9 shrink-0 overflow-hidden rounded">
                <Image
                  src={item.posterUrl}
                  alt=""
                  fill
                  sizes="36px"
                  className="object-cover"
                />
              </div>
              <span className="truncate text-[13px] text-white/85">
                {item.title}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SearchOverlay({
  index,
  onClose,
}: {
  index: SearchEntry[];
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return index.slice(0, 8);
    return index.filter((entry) => entry.title.toLowerCase().includes(q));
  }, [index, query]);

  return (
    <div className="animate-fade-in fixed inset-0 z-[60] overflow-y-auto bg-black/85 backdrop-blur-md">
      <div className="mx-auto w-full max-w-3xl px-4 pt-20 pb-16 sm:px-6">
        <div className="flex items-center gap-3 border-b border-white/15 pb-4">
          <Search className="size-6 shrink-0 text-[#e50914]" />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Названия сериалов, жанры…"
            aria-label="Поиск сериалов"
            className="w-full bg-transparent text-lg text-white placeholder:text-white/35 focus:outline-none sm:text-xl"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть поиск"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-white/[0.08] text-white/80 transition hover:bg-white/15 hover:text-white"
          >
            <X className="size-[18px]" />
          </button>
        </div>

        <p className="mt-6 text-[11px] font-semibold tracking-[0.16em] text-white/40 uppercase">
          {query.trim() ? "Результаты" : "Популярные сериалы"}
        </p>

        {results.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-6 py-14 text-center">
            <p className="text-white/70">Ничего не нашлось</p>
            <p className="mt-1 text-sm text-white/40">
              Попробуйте другое название или жанр.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4">
            {results.map((entry) => (
              <Link
                key={entry.slug}
                href={`/series/${entry.slug}`}
                onClick={onClose}
                className="group"
              >
                <div className="relative aspect-[2/3] overflow-hidden rounded-lg ring-1 ring-white/[0.06] transition duration-300 group-hover:ring-[#e50914]/70">
                  <Image
                    src={entry.posterUrl}
                    alt={entry.title}
                    fill
                    sizes="(max-width: 640px) 30vw, 200px"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
                  <div className="absolute right-2 bottom-2 grid size-8 place-items-center rounded-full bg-[#e50914] opacity-0 shadow-lg transition group-hover:opacity-100">
                    <Play className="ml-0.5 size-3.5 fill-white text-white" />
                  </div>
                </div>
                <p className="mt-2 truncate text-[13px] font-medium text-white/90">
                  {entry.title}
                </p>
                <p className="text-[11px] text-white/40">
                  {[entry.year, entry.rating && `★ ${entry.rating}`]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
