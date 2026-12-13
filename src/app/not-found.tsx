import Link from "next/link";
import { ArrowLeft, Film } from "lucide-react";

export default function NotFound() {
  return (
    <main className="grid min-h-[80vh] place-items-center px-6 pt-20">
      <div className="max-w-md text-center">
        <div className="mx-auto grid size-14 place-items-center rounded-full border border-white/10 bg-white/[0.04]">
          <Film className="size-6 text-[#e50914]" />
        </div>
        <p className="mt-6 text-[11px] font-semibold tracking-[0.24em] text-[#e50914] uppercase">
          Ошибка 404
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
          Такого сериала нет
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-white/50">
          Возможно, страница переехала или ссылка устарела. Вернитесь в каталог
          и выберите что-нибудь другое.
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex items-center gap-2 rounded-md bg-white px-5 py-2.5 text-[13.5px] font-bold text-black transition hover:bg-white/85"
        >
          <ArrowLeft className="size-4" />
          На главную
        </Link>
      </div>
    </main>
  );
}
