"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Book = {
  id: number;
  slug: string;
  title: string;
  cover_url: string | null;
  background_video_url: string | null;
  description: string | null;
};

export default function Home() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadBooks() {
      setLoading(true);
      setErrorMessage("");

      const { data, error } = await supabase
        .from("books")
        .select(
          "id, slug, title, cover_url, background_video_url, description"
        )
        .order("id", { ascending: true });

      if (error) {
        console.error("BOOKS ERROR:", error);
        setErrorMessage(error.message);
        setBooks([]);
        setLoading(false);
        return;
      }

      console.log("BOOKS:", data);

      setBooks(data ?? []);
      setLoading(false);
    }

    loadBooks();
  }, []);

  return (
    <main className="min-h-screen text-white">

      {/* ARKA PLAN VİDEO */}
      <div className="fixed inset-0 z-0 overflow-hidden">
        <video
          autoPlay
          muted
          loop
          playsInline
          className="h-full w-full object-cover"
        >
          <source src="/videos/home.mp4" type="video/mp4" />
        </video>

        <div className="absolute inset-0 bg-black/65" />
      </div>

      {/* TÜM SAYFA */}
      <div className="relative z-10">

        {/* ÜST MENÜ */}
        <nav className="border-b border-white/10 bg-black/20 px-6 py-6 backdrop-blur-sm">
          <div className="mx-auto flex max-w-6xl items-center justify-between">

            <div>
              <h1 className="text-2xl font-bold tracking-[0.25em]">
                AYNIRVA
              </h1>

              <p className="text-[10px] tracking-[0.4em] text-gray-300">
                BOOKS
              </p>
            </div>

            <div className="flex gap-6 text-sm text-gray-300">
              <a
                href="#kitaplar"
                className="transition hover:text-white"
              >
                Kitaplar
              </a>

              <a
                href="#hakkinda"
                className="transition hover:text-white"
              >
                Hakkında
              </a>

              <a
                href="#iletisim"
                className="transition hover:text-white"
              >
                İletişim
              </a>
            </div>

          </div>
        </nav>

        {/* ANA BÖLÜM */}
        <section className="flex min-h-[85vh] items-center px-6 py-32">
          <div className="mx-auto w-full max-w-6xl">

            <p className="mb-5 text-sm uppercase tracking-[0.5em] text-gray-300">
              Aynırva Books
            </p>

            <h2 className="max-w-4xl text-5xl font-bold leading-tight md:text-7xl">
              Hikâyelerin
              <br />

              <span className="text-gray-300">
                henüz anlatılmamış
              </span>

              <br />

              dünyasına hoş geldin.
            </h2>

            <p className="mt-8 max-w-xl text-lg leading-8 text-gray-300">
              Karanlık aşkların, tehlikeli sırların ve unutulmaz
              karakterlerin dünyasına açılan bağımsız bir kitaplık.
            </p>

            <a
              href="#kitaplar"
              className="mt-10 inline-block rounded-full bg-white px-7 py-3 text-sm font-semibold text-black transition hover:bg-gray-200"
            >
              Kitapları Keşfet
            </a>

          </div>
        </section>

        {/* KİTAPLAR */}
        <section
          id="kitaplar"
          className="border-t border-white/10 bg-black/75 px-6 py-24 backdrop-blur-sm"
        >
          <div className="mx-auto max-w-6xl">

            <p className="mb-3 text-xs uppercase tracking-[0.4em] text-gray-400">
              Koleksiyon
            </p>

            <h2 className="mb-12 text-4xl font-bold">
              Kitaplar
            </h2>

            {/* YÜKLENİYOR */}
            {loading && (
              <div className="rounded-xl border border-white/10 bg-white/5 p-8">
                <p className="text-gray-400">
                  Kitaplar yükleniyor...
                </p>
              </div>
            )}

            {/* SUPABASE HATASI */}
            {!loading && errorMessage && (
              <div className="rounded-xl border border-red-500/30 bg-red-950/30 p-8">
                <p className="font-semibold text-red-300">
                  Kitaplar yüklenirken bir hata oluştu.
                </p>

                <p className="mt-3 text-sm text-red-200/70">
                  {errorMessage}
                </p>
              </div>
            )}

            {/* KİTAP YOK */}
            {!loading && !errorMessage && books.length === 0 && (
              <div className="rounded-xl border border-white/10 bg-white/5 p-8">
                <p className="text-gray-400">
                  Henüz kitap eklenmemiş.
                </p>
              </div>
            )}

            {/* KİTAPLAR */}
            {!loading && !errorMessage && books.length > 0 && (
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">

                {books.map((book) => (
                  <article
                    key={book.id}
                    className="overflow-hidden rounded-2xl border border-white/10 bg-[#111114]/90"
                  >

                    {/* KAPAK */}
                    <div className="h-[430px] bg-[#18181b]">

                      {book.cover_url ? (
                        <img
                          src={book.cover_url}
                          alt={book.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <p className="text-sm tracking-[0.3em] text-gray-600">
                            KAPAK
                          </p>
                        </div>
                      )}

                    </div>

                    {/* BİLGİLER */}
                    <div className="p-6">

                      <p className="text-xs uppercase tracking-widest text-gray-500">
                        Kitap
                      </p>

                      <h3 className="mt-2 text-2xl font-semibold">
                        {book.title}
                      </h3>

                      <p className="mt-3 text-sm leading-6 text-gray-400">
                        {book.description ||
                          "Kitabın açıklaması yakında burada yer alacak."}
                      </p>

                      <a
                        href={`/kitap/${book.slug}`}
                        className="mt-6 inline-block text-sm font-semibold transition hover:text-gray-300"
                      >
                        Kitabı incele →
                      </a>

                    </div>

                  </article>
                ))}

              </div>
            )}

          </div>
        </section>

        {/* HAKKINDA */}
        <section
          id="hakkinda"
          className="border-t border-white/10 bg-black/85 px-6 py-24"
        >
          <div className="mx-auto max-w-3xl text-center">

            <p className="text-xs uppercase tracking-[0.4em] text-gray-500">
              Aynırva Books
            </p>

            <h2 className="mt-4 text-4xl font-bold">
              Hikâyeler burada başlar.
            </h2>

            <p className="mt-8 text-lg leading-8 text-gray-400">
              Farklı dünyaları, karakterleri ve hikâyeleri bir araya
              getiren bağımsız bir kitap platformu.
            </p>

          </div>
        </section>

        {/* İLETİŞİM */}
        <section
          id="iletisim"
          className="border-t border-white/10 bg-black/90 px-6 py-20"
        >
          <div className="mx-auto max-w-6xl">

            <p className="text-xs uppercase tracking-[0.4em] text-gray-500">
              İletişim
            </p>

            <h2 className="mt-3 text-3xl font-bold">
              İletişime geç
            </h2>

            <p className="mt-4 text-gray-400">
              iletisim@aynirvabooks.com
            </p>

          </div>
        </section>

        {/* ALT KISIM */}
        <footer className="border-t border-white/10 bg-black px-6 py-8">
          <div className="mx-auto flex max-w-6xl justify-between text-sm text-gray-600">

            <p>
              © 2026 Aynırva Books
            </p>

            <p>
              Aynırva Books
            </p>

          </div>
        </footer>

      </div>
    </main>
  );
}