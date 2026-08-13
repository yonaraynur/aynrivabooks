"use client";

import { useEffect, useRef, useState } from "react";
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

export default function AdminPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [chapterNumber, setChapterNumber] = useState("");
  const [chapterTitle, setChapterTitle] = useState("");
  const [chapterContent, setChapterContent] = useState("");

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadBooks() {
      const { data, error } = await supabase
        .from("books")
        .select("*")
        .order("id", { ascending: true });

      if (error) {
        console.log(error);
        return;
      }

      const loadedBooks: Book[] = data ?? [];

      setBooks(loadedBooks);

      if (loadedBooks.length > 0) {
        setSelectedBook(loadedBooks[0]);
      }
    }

    loadBooks();
  }, []);

  useEffect(() => {
    if (!selectedBook) {
      setChapters([]);
      return;
    }

    const slug = selectedBook.slug;

    async function loadChapters() {
      const { data, error } = await supabase
        .from("chapters")
        .select("*")
        .eq("book_slug", slug)
        .order("chapter_number", {
          ascending: true,
        });

      if (error) {
        console.log(error);
        return;
      }

      setChapters(data ?? []);
    }

    loadChapters();
  }, [selectedBook?.slug]);

  function formatText(command: string) {
    editorRef.current?.focus();
    document.execCommand(command, false);
    setChapterContent(
      editorRef.current?.innerHTML ?? ""
    );
  }

  async function saveChapter() {
    if (!selectedBook) {
      setMessage("Önce bir kitap seç.");
      return;
    }

    const book = selectedBook;

    if (
      !chapterNumber ||
      !chapterTitle.trim() ||
      !chapterContent.trim()
    ) {
      setMessage(
        "Lütfen tüm bölüm alanlarını doldur."
      );
      return;
    }

    setSaving(true);
    setMessage("");

    const number = Number(chapterNumber);

    const { error } = await supabase
      .from("chapters")
      .insert({
        book_slug: book.slug,
        chapter_slug:
          `${book.slug}-bolum-${number}`,
        chapter_number: number,
        title: chapterTitle.trim(),
        content: chapterContent.trim(),
      });

    if (error) {
      setMessage(
        "Bölüm eklenemedi: " + error.message
      );
      setSaving(false);
      return;
    }

    setChapterNumber("");
    setChapterTitle("");
    setChapterContent("");

    if (editorRef.current) {
      editorRef.current.innerHTML = "";
    }

    setMessage(
      "Bölüm başarıyla eklendi! 📚🎉"
    );

    const { data } = await supabase
      .from("chapters")
      .select("*")
      .eq("book_slug", book.slug)
      .order("chapter_number", {
        ascending: true,
      });

    setChapters(data ?? []);
    setSaving(false);
  }

  return (
    <main className="min-h-screen bg-black p-8 text-white">
      <div className="mx-auto max-w-5xl">

        <h1 className="text-4xl font-bold">
          Aynrıva Books
        </h1>

        <p className="mt-2 text-gray-400">
          Yönetim Paneli
        </p>

        {/* KİTAPLAR */}

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {books.map((book) => (
            <button
              key={book.id}
              type="button"
              onClick={() => {
                setSelectedBook(book);
                setMessage("");
              }}
              className={`rounded-2xl border p-6 text-left transition ${
                selectedBook?.id === book.id
                  ? "border-white bg-white text-black"
                  : "border-white/10 bg-white/5"
              }`}
            >
              <h2 className="text-xl font-semibold">
                {book.title}
              </h2>

              <p className="mt-2 opacity-60">
                📚 Bölümler
              </p>
            </button>
          ))}
        </div>

        {/* SEÇİLİ KİTAP */}

        {selectedBook && (
          <div className="mt-8">

            {/* BÖLÜM EKLEME */}

            <div className="rounded-2xl border border-white/10 p-6">

              <h2 className="text-2xl font-semibold">
                {selectedBook.title} — Yeni Bölüm
              </h2>

              <input
                type="number"
                value={chapterNumber}
                onChange={(e) =>
                  setChapterNumber(
                    e.target.value
                  )
                }
                placeholder="Bölüm numarası"
                className="mt-6 w-full rounded-xl border border-white/10 bg-white/5 p-4 text-white"
              />

              <input
                type="text"
                value={chapterTitle}
                onChange={(e) =>
                  setChapterTitle(
                    e.target.value
                  )
                }
                placeholder="Bölüm başlığı"
                className="mt-4 w-full rounded-xl border border-white/10 bg-white/5 p-4 text-white"
              />

              {/* EDİTÖR */}

              <div className="mt-4 overflow-hidden rounded-xl border border-white/10">

                <div className="flex flex-wrap gap-2 border-b border-white/10 bg-white/5 p-3">

                  <button
                    type="button"
                    onClick={() =>
                      formatText("bold")
                    }
                    className="rounded-lg border px-4 py-2 font-bold"
                  >
                    B
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      formatText("italic")
                    }
                    className="rounded-lg border px-4 py-2 italic"
                  >
                    I
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      formatText("underline")
                    }
                    className="rounded-lg border px-4 py-2 underline"
                  >
                    U
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      formatText("justifyLeft")
                    }
                    className="rounded-lg border px-4 py-2"
                  >
                    ⬅
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      formatText("justifyCenter")
                    }
                    className="rounded-lg border px-4 py-2"
                  >
                    ↔
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      formatText("justifyRight")
                    }
                    className="rounded-lg border px-4 py-2"
                  >
                    ➡
                  </button>

                </div>

                <div
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={() =>
                    setChapterContent(
                      editorRef.current?.innerHTML ?? ""
                    )
                  }
                  className="min-h-64 w-full bg-white/5 p-4 text-white outline-none"
                />

              </div>

              <button
                type="button"
                onClick={saveChapter}
                disabled={saving}
                className="mt-5 rounded-xl bg-white px-5 py-3 font-semibold text-black"
              >
                {saving
                  ? "Kaydediliyor..."
                  : "Bölümü Kaydet"}
              </button>

              {message && (
                <p className="mt-4 text-gray-300">
                  {message}
                </p>
              )}

            </div>

            {/* BÖLÜMLER */}

            <div className="mt-8 rounded-2xl border border-white/10 p-6">

              <h2 className="text-2xl font-bold">
                Bölümler
              </h2>

              <div className="mt-4 space-y-3">

                {chapters.length === 0 ? (
                  <p className="text-gray-500">
                    Henüz bölüm yok.
                  </p>
                ) : (
                  chapters.map((chapter) => (
                    <div
                      key={chapter.id}
                      className="flex items-center justify-between rounded-xl border border-white/10 p-4"
                    >

                      <div>
                        <p className="font-semibold">
                          Bölüm{" "}
                          {chapter.chapter_number}
                        </p>

                        <p className="text-sm text-gray-500">
                          {chapter.title}
                        </p>
                      </div>

                      <div className="flex gap-2">

                        <button
                          type="button"
                          className="rounded-lg border px-4 py-2"
                        >
                          ✏️ Düzenle
                        </button>

                        <button
                          type="button"
                          className="rounded-lg border px-4 py-2"
                        >
                          🗑️ Sil
                        </button>

                      </div>

                    </div>
                  ))
                )}

              </div>
            </div>

          </div>
        )}

      </div>
    </main>
  );
}