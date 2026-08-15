"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Book = {
  id: number;
  slug: string;
  title: string;
  cover_url: string | null;
  background_video_url: string | null;
  description: string | null;
};

type Chapter = {
  id: number;
  book_slug: string;
  chapter_number: number;
  chapter_slug: string;
  title: string;
  content: string;
};

export default function BookPage() {
  const params = useParams();

  const slug =
    typeof params.slug === "string"
      ? params.slug
      : Array.isArray(params.slug)
      ? params.slug[0]
      : "";

  const [book, setBook] = useState<Book | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!slug) return;

    async function loadBook() {
      setLoading(true);
      setErrorMessage("");

      // =========================
      // KİTABI ÇEK
      // =========================

      const {
        data: bookData,
        error: bookError,
      } = await supabase
        .from("books")
        .select(
          "id, slug, title, cover_url, background_video_url, description"
        )
        .eq("slug", slug)
        .maybeSingle();

      if (bookError) {
        console.error("BOOK ERROR:", bookError);

        setErrorMessage(
          "Kitap yüklenemedi: " + bookError.message
        );

        setLoading(false);
        return;
      }

      if (!bookData) {
        setErrorMessage(
          "Bu kitaba ait kitap bulunamadı."
        );

        setLoading(false);
        return;
      }

      setBook(bookData as Book);

      // =========================
      // BÖLÜMLERİ ÇEK
      // =========================

      const {
        data: chapterData,
        error: chapterError,
      } = await supabase
        .from("chapters")
        .select("*")
        .eq("book_slug", slug)
        .order("chapter_number", {
          ascending: true,
        });

      if (chapterError) {
        console.error(
          "CHAPTER ERROR:",
          chapterError
        );

        setErrorMessage(
          "Bölümler yüklenemedi: " +
            chapterError.message
        );

        setLoading(false);
        return;
      }

      setChapters(
        (chapterData ?? []) as Chapter[]
      );

      setLoading(false);
    }

    void loadBook();
  }, [slug]);

  // =========================
  // YÜKLENİYOR
  // =========================

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black text-white">
        <p className="text-gray-400">
          Kitap yükleniyor...
        </p>
      </main>
    );
  }

  // =========================
  // HATA
  // =========================

  if (errorMessage || !book) {
    return (
      <main className="min-h-screen bg-black px-6 py-12 text-white">
        <div className="mx-auto max-w-4xl">

          <Link
            href="/"
            className="text-sm text-gray-400 transition hover:text-white"
          >
            ← Ana sayfaya dön
          </Link>

          <div className="mt-8 rounded-2xl border border-red-500/20 bg-red-950/20 p-8">

            <h1 className="text-2xl font-bold text-red-300">
              Kitap bulunamadı
            </h1>

            <p className="mt-3 text-gray-400">
              {errorMessage ||
                "Bu kitap mevcut değil."}
            </p>

          </div>

        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">

      {/* ========================= */}
      {/* ARKA PLAN VİDEOSU */}
      {/* ========================= */}

      {book.background_video_url && (
        <div className="fixed inset-0 z-0 overflow-hidden">

          <video
            autoPlay
            muted
            loop
            playsInline
            className="h-full w-full object-cover"
          >
            <source
              src={book.background_video_url}
              type="video/mp4"
            />
          </video>

          <div className="absolute inset-0 bg-black/75" />

        </div>
      )}

      {/* ========================= */}
      {/* İÇERİK */}
      {/* ========================= */}

      <div className="relative z-10">

        {/* ========================= */}
        {/* ÜST MENÜ */}
        {/* ========================= */}

        <nav className="border-b border-white/10 bg-black/30 px-6 py-6 backdrop-blur-md">

          <div className="mx-auto flex max-w-6xl items-center justify-between">

            <Link
              href="/"
              className="text-xl font-bold tracking-[0.25em]"
            >
              AYNIRVA
            </Link>

            <Link
              href="/"
              className="text-sm text-gray-400 transition hover:text-white"
            >
              ← Kitaplara dön
            </Link>

          </div>

        </nav>

        {/* ========================= */}
        {/* KİTAP TANITIM */}
        {/* ========================= */}

        <section className="px-6 py-20 md:py-28">

          <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[320px_1fr]">

            {/* KAPAK */}

            <div className="mx-auto w-full max-w-[320px] overflow-hidden rounded-2xl border border-white/10 shadow-2xl">

              {book.cover_url ? (
                <img
                  src={book.cover_url}
                  alt={`${book.title} kitap kapağı`}
                  className="w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[2/3] items-center justify-center bg-white/5 p-6">

                  <p className="text-center text-2xl font-semibold text-gray-400">
                    {book.title}
                  </p>

                </div>
              )}

            </div>

            {/* BİLGİLER */}

            <div>

              <p className="text-xs uppercase tracking-[0.5em] text-gray-500">
                Aynırva Books
              </p>

              <h1 className="mt-4 text-5xl font-bold leading-tight md:text-7xl">
                {book.title}
              </h1>

              {book.description && (
                <p className="mt-8 max-w-2xl text-lg leading-8 text-gray-300">
                  {book.description}
                </p>
              )}

              <div className="mt-8 flex flex-wrap gap-4">

                <a
                  href="#bolumler"
                  className="rounded-full bg-white px-7 py-3 text-sm font-semibold text-black transition hover:bg-gray-200"
                >
                  Bölümleri Gör
                </a>

              </div>

            </div>

          </div>

        </section>

        {/* ========================= */}
        {/* BÖLÜMLER */}
        {/* ========================= */}

        <section
          id="bolumler"
          className="border-t border-white/10 bg-black/80 px-6 py-20 backdrop-blur-md"
        >

          <div className="mx-auto max-w-5xl">

            <p className="text-xs uppercase tracking-[0.4em] text-gray-500">
              Okuma
            </p>

            <h2 className="mt-3 text-4xl font-bold">
              Bölümler
            </h2>

            {chapters.length === 0 ? (

              <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-8">

                <p className="text-gray-500">
                  Bu kitaba henüz bölüm eklenmemiş.
                </p>

              </div>

            ) : (

              <div className="mt-8 space-y-3">

                {chapters.map((chapter) => (

                  <Link
                    key={chapter.id}
                    href={`/kitap/${book.slug}/bolum/${chapter.chapter_slug}`}
                    className="group flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-white/25 hover:bg-white/[0.07]"
                  >

                    <div className="flex items-center gap-5">

                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-sm font-semibold text-gray-400 transition group-hover:bg-white group-hover:text-black">
                        {chapter.chapter_number}
                      </div>

                      <div>

                        <p className="text-xs uppercase tracking-widest text-gray-500">
                          Bölüm{" "}
                          {chapter.chapter_number}
                        </p>

                        <h3 className="mt-1 text-lg font-semibold">
                          {chapter.title}
                        </h3>

                      </div>

                    </div>

                    <span className="text-xl text-gray-500 transition group-hover:translate-x-1 group-hover:text-white">
                      →
                    </span>

                  </Link>

                ))}

              </div>

            )}

          </div>

        </section>

        {/* ========================= */}
        {/* ALT KISIM */}
        {/* ========================= */}

        <footer className="border-t border-white/10 bg-black px-6 py-8">

          <div className="mx-auto flex max-w-6xl justify-between text-sm text-gray-600">

            <p>
              © 2026 Aynırva Books
            </p>

            <Link
              href="/"
              className="transition hover:text-white"
            >
              Aynırva Books
            </Link>

          </div>

        </footer>

      </div>

    </main>
  );
}