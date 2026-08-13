"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Chapter = {
  id: number;
  chapter_number: number;
  title: string;
};

export default function Kitap1() {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function getChapters() {
    const { data, error } = await supabase
      .from("chapters")
      .select("id, chapter_number, title")
      .eq("book_slug", "kitap1")
      .order("chapter_number", { ascending: true });

    if (!error) {
      setChapters(data || []);
    }
  }

  async function getComments() {
    const { data, error } = await supabase
      .from("comments")
      .select("*")
      .eq("book_slug", "kitap1")
      .order("created_at", { ascending: false });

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
        book_slug: "kitap1",
        chapter_slug: "kitap1",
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
    getChapters();
    getComments();
  }, []);

  return (
    <main className="min-h-screen p-8">
      <h1 className="text-4xl font-bold">
        Kitap 1
      </h1>

      <p className="mt-4">
        Bölümler
      </p>

      <section className="mt-8">
        {chapters.length === 0 ? (
          <p className="text-gray-500">
            Henüz bölüm eklenmemiş.
          </p>
        ) : (
          <div className="space-y-4">
            {chapters.map((chapter) => (
              <Link
                key={chapter.id}
                href={`/kitap/kitap1/${chapter.chapter_number}`}
                className="block rounded-xl border p-5 transition hover:bg-black hover:text-white"
              >
                <p className="text-sm text-gray-500">
                  Bölüm {chapter.chapter_number}
                </p>

                <h2 className="mt-1 text-xl font-semibold">
                  {chapter.title}
                </h2>
              </Link>
            ))}
          </div>
        )}
      </section>

      <Link
        href="/kitap/kitap1/album"
        className="mt-8 inline-block rounded-xl border border-black px-5 py-3 font-semibold transition hover:bg-black hover:text-white"
      >
        📸 Fotoğraf Albümü
      </Link>

      <section className="mt-10">
        <h2 className="mb-4 text-2xl font-bold">
          Yorumlar
        </h2>

        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              addComment();
            }
          }}
          placeholder="Yorumunu yaz..."
          className="min-h-32 w-full rounded-lg border p-4"
        />

        <button
          onClick={addComment}
          disabled={loading}
          className="mt-3 rounded-lg bg-black px-5 py-3 text-white"
        >
          {loading ? "Gönderiliyor..." : "Yorum Yap"}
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
                className="rounded-lg border p-4"
              >
                {item.content}
              </div>
            ))
          )}
        </div>
      </section>
    </main>
  );
}