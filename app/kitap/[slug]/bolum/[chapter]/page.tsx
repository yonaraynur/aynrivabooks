"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Chapter = {
  id: number;
  book_slug: string;
  chapter_slug: string;
  chapter_number: number;
  title: string;
  content: string;
};

export default function ChapterPage() {
  const params = useParams();

  const slug =
    typeof params.slug === "string"
      ? params.slug
      : Array.isArray(params.slug)
      ? params.slug[0]
      : "";

  const chapterSlug =
    typeof params.chapter === "string"
      ? params.chapter
      : Array.isArray(params.chapter)
      ? params.chapter[0]
      : "";

  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  // =========================
  // BÖLÜMÜ VE YORUMLARI ÇEK
  // =========================

  useEffect(() => {
    if (!slug || !chapterSlug) return;

    async function loadPage() {
      setLoading(true);

      const { data: chapterData, error: chapterError } =
        await supabase
          .from("chapters")
          .select("*")
          .eq("book_slug", slug)
          .eq("chapter_slug", chapterSlug)
          .maybeSingle();

      if (chapterError) {
        console.error("CHAPTER ERROR:", chapterError);
        setChapter(null);
        setLoading(false);
        return;
      }

      if (!chapterData) {
        setChapter(null);
        setLoading(false);
        return;
      }

      setChapter(chapterData as Chapter);

      // =========================
      // YORUMLARI ÇEK
      // =========================

      const { data: commentData, error: commentError } =
        await supabase
          .from("comments")
          .select("*")
          .eq("book_slug", slug)
          .eq("chapter_slug", chapterSlug)
          .order("created_at", {
            ascending: false,
          });

      if (commentError) {
        console.error("COMMENTS ERROR:", commentError);
      }

      setComments(commentData || []);
      setLoading(false);
    }

    void loadPage();
  }, [slug, chapterSlug]);

  // =========================
  // YORUM EKLE
  // =========================

  async function addComment() {
    if (!comment.trim() || !chapter) return;

    setSending(true);

    const { error } = await supabase
      .from("comments")
      .insert({
        content: comment.trim(),
        book_slug: slug,
        chapter_slug: chapterSlug,
      });

    if (error) {
      alert("Yorum eklenemedi: " + error.message);
    } else {
      setComment("");

      const { data } = await supabase
        .from("comments")
        .select("*")
        .eq("book_slug", slug)
        .eq("chapter_slug", chapterSlug)
        .order("created_at", {
          ascending: false,
        });

      setComments(data || []);
    }

    setSending(false);
  }

  // =========================
  // YÜKLENİYOR
  // =========================

  if (loading) {
    return (
      <main className="min-h-screen bg-[#0b0b0d] p-8 text-white">
        <p>Yükleniyor...</p>
      </main>
    );
  }

  // =========================
  // BÖLÜM BULUNAMADI
  // =========================

  if (!chapter) {
    return (
      <main className="min-h-screen bg-[#0b0b0d] p-8 text-white">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-2xl font-bold">
            Bölüm bulunamadı.
          </h1>

          <Link
            href={`/kitap/${slug}`}
            className="mt-6 inline-block rounded-xl bg-white px-5 py-3 font-semibold text-black"
          >
            ← Kitaba Dön
          </Link>
        </div>
      </main>
    );
  }

  // =========================
  // BÖLÜM SAYFASI
  // =========================

  return (
    <main className="min-h-screen bg-[#0b0b0d] px-6 py-12 text-white">

      <article className="mx-auto max-w-3xl">

        {/* KİTABA DÖN */}

        <Link
          href={`/kitap/${slug}`}
          className="text-sm text-gray-400 transition hover:text-white"
        >
          ← Bölümlere Dön
        </Link>

        {/* BAŞLIK */}

        <p className="mt-10 text-sm text-gray-500">
          Bölüm {chapter.chapter_number}
        </p>

        <h1 className="mt-2 text-4xl font-bold md:text-5xl">
          {chapter.title}
        </h1>

        {/* İÇERİK */}

        <div
          className="prose prose-lg prose-invert mt-10 max-w-none leading-8"
          dangerouslySetInnerHTML={{
            __html: chapter.content,
          }}
        />

        {/* ========================= */}
        {/* BÖLÜM GEÇİŞLERİ */}
        {/* ========================= */}

        <div className="mt-16 flex items-center justify-between gap-4 border-t border-white/10 pt-8">

          {/* ÖNCEKİ */}

          {chapter.chapter_number > 1 ? (
            <Link
              href={`/kitap/${slug}/bolum/${slug}-bolum-${
                chapter.chapter_number - 1
              }`}
              className="rounded-xl border border-white/10 px-5 py-3 font-semibold transition hover:bg-white hover:text-black"
            >
              ← Önceki Bölüm
            </Link>
          ) : (
            <div />
          )}

          {/* BÖLÜMLER */}

          <Link
            href={`/kitap/${slug}`}
            className="rounded-xl border border-white/10 px-5 py-3 transition hover:bg-white hover:text-black"
          >
            Bölümler
          </Link>

          {/* SONRAKİ */}

          <Link
            href={`/kitap/${slug}/bolum/${slug}-bolum-${
              chapter.chapter_number + 1
            }`}
            className="rounded-xl bg-white px-5 py-3 font-semibold text-black transition hover:bg-gray-200"
          >
            Sonraki Bölüm →
          </Link>

        </div>

        {/* ========================= */}
        {/* YORUMLAR */}
        {/* ========================= */}

        <section className="mt-16 border-t border-white/10 pt-10">

          <h2 className="text-2xl font-bold">
            💬 Bölüm Yorumları
          </h2>

          {/* YORUM KUTUSU */}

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
            placeholder="Bu bölüm hakkında ne düşünüyorsun?"
            className="mt-5 min-h-32 w-full rounded-xl border border-white/10 bg-white/5 p-4 text-white outline-none placeholder:text-gray-500 focus:border-white/30"
          />

          {/* YORUM BUTONU */}

          <button
            onClick={() => void addComment()}
            disabled={sending}
            className="mt-3 rounded-xl bg-white px-5 py-3 font-semibold text-black transition hover:bg-gray-200 disabled:opacity-50"
          >
            {sending
              ? "Gönderiliyor..."
              : "Yorum Yap"}
          </button>

          {/* YORUMLAR */}

          <div className="mt-8 space-y-4">

            {comments.length === 0 ? (
              <p className="text-gray-500">
                Bu bölüme henüz yorum yapılmamış.
              </p>
            ) : (
              comments.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-white/10 bg-white/5 p-4"
                >
                  <p className="text-gray-200">
                    {item.content}
                  </p>
                </div>
              ))
            )}

          </div>

        </section>

      </article>

    </main>
  );
}