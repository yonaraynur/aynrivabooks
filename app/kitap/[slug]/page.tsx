"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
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
  chapter_number: number;
  title: string;
};

type Comment = {
  id: number;
  content: string;
  book_slug: string;
  chapter_slug: string | null;
  created_at?: string;
  [key: string]: unknown;
};

export default function BookPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [book, setBook] = useState<Book | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  // =========================
  // KİTABI GETİR
  // =========================

  async function getBook() {
    const { data, error } = await supabase
      .from("books")
      .select("*")
      .eq("slug", slug)
      .single();

    if (error) {
      console.error("Kitap yüklenemedi:", error);
      return;
    }

    setBook(data);
  }

  // =========================
  // BÖLÜMLERİ GETİR
  // =========================

  async function getChapters() {
    const { data, error } = await supabase
      .from("chapters")
      .select("id, chapter_number, title")
      .eq("book_slug", slug)
      .order("chapter_number", {
        ascending: true,
      });

    if (error) {
      console.error("Bölümler yüklenemedi:", error);
      return;
    }

    setChapters(data || []);
  }

  // =========================
  // YORUMLARI GETİR
  // =========================

  async function getComments() {
    const { data, error } = await supabase
      .from("comments")
      .select("*")
      .eq("book_slug", slug)
      .order("created_at", {
        ascending: false,
      });

    if (error) {
      console.error("Yorumlar yüklenemedi:", error);
      return;
    }

    setComments((data || []) as Comment[]);
  }

  // =========================
  // YORUM EKLE
  // =========================

  async function addComment() {
    if (!comment.trim()) return;

    setLoading(true);

    const { error } = await supabase
      .from("comments")
      .insert({
        content: comment.trim(),
        book_slug: slug,
        chapter_slug: slug,
      });

    if (error) {
      alert("Yorum eklenemedi: " + error.message);
    } else {
      setComment("");

      // Yeni yorum eklendikten sonra listeyi yenile
      await getComments();
    }

    setLoading(false);
  }

  // =========================
  // SAYFAYI YÜKLE
  // =========================

  useEffect(() => {
    if (!slug) return;

    async function loadPage() {
      setPageLoading(true);

      await Promise.all([
        getBook(),
        getChapters(),
        getComments(),
      ]);

      setPageLoading(false);
    }

    void loadPage();
  }, [slug]);

  // =========================
  // YORUMLARI CANLI TAKİP ET
  // =========================

  useEffect(() => {
    if (!slug) return;

    const channel = supabase
      .channel(`comments-${slug}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "comments",
          filter: `book_slug=eq.${slug}`,
        },
        async () => {
          // Admin yorum eklediğinde veya sildiğinde
          // okur tarafındaki listeyi tekrar çek
          await getComments();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [slug]);

  // =========================
  // SAYFAYA GERİ DÖNÜLDÜĞÜNDE
  // YORUMLARI YENİLE
  // =========================

  useEffect(() => {
    function handleFocus() {
      void getComments();
    }

    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [slug]);

  // =========================
  // YÜKLENİYOR
  // =========================

  if (pageLoading) {
    return (
      <main className="min-h-screen bg-black p-8 text-white">
        <p className="text-gray-400">
          Yükleniyor...
        </p>
      </main>
    );
  }

  // =========================
  // KİTAP BULUNAMADI
  // =========================

  if (!book) {
    return (
      <main className="min-h-screen bg-black p-8 text-white">
        <p className="text-gray-400">
          Kitap bulunamadı.
        </p>

        <Link
          href="/"
          className="mt-5 inline-block rounded-lg bg-white px-5 py-3 text-black"
        >
          Ana sayfaya dön
        </Link>
      </main>
    );
  }

  // =========================
  // SAYFA
  // =========================

  return (
    <main className="min-h-screen bg-black p-8 text-white">

      <div className="mx-auto max-w-5xl">

        {/* ÜST KISIM */}

        <Link
          href="/"
          className="text-sm text-gray-400 transition hover:text-white"
        >
          ← Ana sayfa
        </Link>

        <div className="mt-8">

          <p className="text-xs uppercase tracking-[0.4em] text-gray-500">
            Aynırva Books
          </p>

          <h1 className="mt-3 text-5xl font-bold">
            {book.title}
          </h1>

          {book.description && (
            <p className="mt-6 max-w-2xl text-lg leading-8 text-gray-400">
              {book.description}
            </p>
          )}

        </div>

        {/* KAPAK */}

        {book.cover_url && (
          <div className="mt-10 max-w-sm">
            <img
              src={book.cover_url}
              alt={book.title}
              className="w-full rounded-2xl object-cover"
            />
          </div>
        )}

        {/* BÖLÜMLER */}

        <section className="mt-12">

          <h2 className="text-3xl font-bold">
            Bölümler
          </h2>

          <div className="mt-6 space-y-4">

            {chapters.length === 0 ? (
              <p className="text-gray-500">
                Henüz bölüm eklenmemiş.
              </p>
            ) : (
              chapters.map((chapter) => (
                <Link
                  key={chapter.id}
                  href={`/kitap/${slug}/${chapter.chapter_number}`}
                  className="block rounded-xl border border-white/10 p-5 transition hover:bg-white hover:text-black"
                >

                  <p className="text-sm opacity-50">
                    Bölüm {chapter.chapter_number}
                  </p>

                  <h3 className="mt-1 text-xl font-semibold">
                    {chapter.title}
                  </h3>

                </Link>
              ))
            )}

          </div>

        </section>

        {/* ALBÜM */}

        <Link
          href={`/kitap/${slug}/album`}
          className="mt-10 inline-block rounded-xl border border-white/20 px-5 py-3 font-semibold transition hover:bg-white hover:text-black"
        >
          📸 Fotoğraf Albümü
        </Link>

        {/* YORUMLAR */}

        <section className="mt-12 border-t border-white/10 pt-10">

          <h2 className="text-3xl font-bold">
            Yorumlar
          </h2>

          <textarea
            value={comment}
            onChange={(e) =>
              setComment(e.target.value)
            }
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey
              ) {
                e.preventDefault();
                void addComment();
              }
            }}
            placeholder="Yorumunu yaz..."
            className="mt-6 min-h-32 w-full rounded-xl border border-white/10 bg-white/5 p-4 text-white outline-none"
          />

          <button
            type="button"
            onClick={() => void addComment()}
            disabled={loading}
            className="mt-3 rounded-xl bg-white px-5 py-3 font-semibold text-black"
          >
            {loading
              ? "Gönderiliyor..."
              : "Yorum Yap"}
          </button>

          {/* YORUM LİSTESİ */}

          <div className="mt-8 space-y-4">

            {comments.length === 0 ? (
              <p className="text-gray-500">
                Henüz yorum yok.
              </p>
            ) : (
              comments.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-white/10 p-4"
                >

                  <p className="whitespace-pre-wrap break-words">
                    {item.content}
                  </p>

                  {item.created_at && (
                    <p className="mt-2 text-xs text-gray-500">
                      {new Date(
                        item.created_at
                      ).toLocaleString("tr-TR")}
                    </p>
                  )}

                </div>
              ))
            )}

          </div>

        </section>

      </div>

    </main>
  );
}