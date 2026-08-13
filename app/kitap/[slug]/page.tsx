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

export default function BookPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [book, setBook] = useState<Book | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  async function getBook() {
    const { data, error } = await supabase
      .from("books")
      .select("*")
      .eq("slug", slug)
      .single();

    if (!error) {
      setBook(data);
    }
  }

  async function getChapters() {
    const { data, error } = await supabase
      .from("chapters")
      .select("id, chapter_number, title")
      .eq("book_slug", slug)
      .order("chapter_number", {
        ascending: true,
      });

    if (!error) {
      setChapters(data || []);
    }
  }

  async function getComments() {
    const { data, error } = await supabase
      .from("comments")
      .select("*")
      .eq("book_slug", slug)
      .order("created_at", {
        ascending: false,
      });

    if (!error) {
      setComments(data || []);
    }
  }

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
      await getComments();
    }

    setLoading(false);
  }

  useEffect(() => {
    if (!slug) return;

    async function loadPage() {
      await Promise.all([
        getBook(),
        getChapters(),
        getComments(),
      ]);

      setPageLoading(false);
    }

    loadPage();
  }, [slug]);

  if (pageLoading) {
    return (
      <main className="min-h-screen bg-black p-8 text-white">
        <p className="text-gray-400">
          Yükleniyor...
        </p>
      </main>
    );
  }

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
                addComment();
              }
            }}
            placeholder="Yorumunu yaz..."
            className="mt-6 min-h-32 w-full rounded-xl border border-white/10 bg-white/5 p-4 text-white outline-none"
          />

          <button
            onClick={addComment}
            disabled={loading}
            className="mt-3 rounded-xl bg-white px-5 py-3 font-semibold text-black"
          >
            {loading
              ? "Gönderiliyor..."
              : "Yorum Yap"}
          </button>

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
                  {item.content}
                </div>
              ))
            )}

          </div>

        </section>

      </div>

    </main>
  );
}