"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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

type Comment = {
  id: number;
  created_at?: string;
  [key: string]: unknown;
};

export default function AdminPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  // =========================
  // YENİ KİTAP
  // =========================

  const [newTitle, setNewTitle] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newCoverFile, setNewCoverFile] = useState<File | null>(null);
  const [newVideoUrl, setNewVideoUrl] = useState("");
  const [addingBook, setAddingBook] = useState(false);

  // =========================
  // KİTAP DÜZENLEME
  // =========================

  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editVideoUrl, setEditVideoUrl] = useState("");
  const [editCoverFile, setEditCoverFile] = useState<File | null>(null);
  const [updatingBook, setUpdatingBook] = useState(false);

  // =========================
  // BÖLÜMLER
  // =========================

  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [chapterNumber, setChapterNumber] = useState("");
  const [chapterTitle, setChapterTitle] = useState("");
  const [chapterContent, setChapterContent] = useState("");

  // =========================
  // BÖLÜM DÜZENLEME
  // =========================

  const [editingChapter, setEditingChapter] = useState<Chapter | null>(null);
  const [editChapterNumber, setEditChapterNumber] = useState("");
  const [editChapterTitle, setEditChapterTitle] = useState("");
  const [editChapterContent, setEditChapterContent] = useState("");
  const [updatingChapter, setUpdatingChapter] = useState(false);

  // =========================
  // YORUMLAR
  // =========================

  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [deletingCommentId, setDeletingCommentId] = useState<number | null>(
    null
  );

  const [saving, setSaving] = useState(false);
  const [deletingBookId, setDeletingBookId] = useState<number | null>(null);
  const [deletingChapterId, setDeletingChapterId] = useState<number | null>(
    null
  );

  const [message, setMessage] = useState("");

  const editorRef = useRef<HTMLDivElement>(null);
  const editEditorRef = useRef<HTMLDivElement>(null);

  // =========================
  // KİTAPLARI ÇEK
  // =========================

  const loadBooks = useCallback(async () => {
    const { data, error } = await supabase
      .from("books")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      console.error("Kitaplar yüklenemedi:", error);
      setMessage("Kitaplar yüklenemedi: " + error.message);
      return;
    }

    const loadedBooks: Book[] = data ?? [];

    setBooks(loadedBooks);

    setSelectedBook((current) => {
      if (current && loadedBooks.some((book) => book.id === current.id)) {
        return current;
      }

      return loadedBooks[0] ?? null;
    });
  }, []);

  useEffect(() => {
    void loadBooks();
  }, [loadBooks]);

  // =========================
  // YORUMLARI ÇEK
  // =========================

  const loadComments = useCallback(async () => {
    setLoadingComments(true);

    const { data, error } = await supabase
      .from("comments")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Yorumlar yüklenemedi:", error);
      setMessage("Yorumlar yüklenemedi: " + error.message);
      setLoadingComments(false);
      return;
    }

    setComments((data ?? []) as Comment[]);
    setLoadingComments(false);
  }, []);

  useEffect(() => {
    void loadComments();
  }, [loadComments]);

  // =========================
  // BÖLÜMLERİ ÇEK
  // =========================

  const selectedBookSlug = selectedBook?.slug;

  useEffect(() => {
    if (!selectedBookSlug) {
      setChapters([]);
      return;
    }

    async function loadChapters() {
      const { data, error } = await supabase
        .from("chapters")
        .select("*")
        .eq("book_slug", selectedBookSlug)
        .order("chapter_number", {
          ascending: true,
        });

      if (error) {
        console.error("Bölümler yüklenemedi:", error);
        setMessage("Bölümler yüklenemedi: " + error.message);
        return;
      }

      setChapters(data ?? []);
    }

    void loadChapters();
  }, [selectedBookSlug]);

  // =========================
  // BÖLÜMLERİ YENİLE
  // =========================

  async function reloadChapters(slug: string) {
    const { data, error } = await supabase
      .from("chapters")
      .select("*")
      .eq("book_slug", slug)
      .order("chapter_number", {
        ascending: true,
      });

    if (error) {
      console.error("Bölümler yenilenemedi:", error);
      setMessage("Bölümler yenilenemedi: " + error.message);
      return;
    }

    setChapters(data ?? []);
  }

  // =========================
  // KAPAK DOSYASI KONTROLÜ
  // =========================

  function validateCoverFile(file: File | null) {
    if (!file) {
      return "Lütfen kitap kapağını seç.";
    }

    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      return "Lütfen PNG, JPG/JPEG veya WEBP formatında bir görsel seç.";
    }

    if (file.size > 10 * 1024 * 1024) {
      return "Kapak görseli 10 MB'dan küçük olmalı.";
    }

    return null;
  }

  // =========================
  // METİN FORMATLAMA
  // =========================

  function formatText(command: string) {
    editorRef.current?.focus();
    document.execCommand(command, false);
    setChapterContent(editorRef.current?.innerHTML ?? "");
  }

  function formatEditText(command: string) {
    editEditorRef.current?.focus();
    document.execCommand(command, false);
    setEditChapterContent(editEditorRef.current?.innerHTML ?? "");
  }

  // =========================
  // YENİ KİTAP EKLE
  // =========================

  async function addBook() {
    if (!newTitle.trim() || !newSlug.trim()) {
      setMessage("Kitap adı ve slug zorunlu.");
      return;
    }

    const coverError = validateCoverFile(newCoverFile);

    if (coverError) {
      setMessage(coverError);
      return;
    }

    if (!newCoverFile) {
      return;
    }

    setAddingBook(true);
    setMessage("Kitap ve kapak yükleniyor...");

    try {
      const cleanSlug = newSlug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-+|-+$/g, "");

      if (!cleanSlug) {
        setMessage(
          "Slug yalnızca İngilizce harf, rakam ve tire içermeli."
        );
        return;
      }

      // =========================
      // KAPAK YÜKLE
      // =========================

      const extension =
        newCoverFile.name.split(".").pop()?.toLowerCase() || "jpg";

      const filePath = `${cleanSlug}/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("bookimages")
        .upload(filePath, newCoverFile, {
          cacheControl: "3600",
          contentType: newCoverFile.type,
          upsert: false,
        });

      if (uploadError) {
        console.error("Kapak yükleme hatası:", uploadError);

        setMessage(
          "Kapak yüklenemedi: " + uploadError.message
        );

        return;
      }

      // =========================
      // PUBLIC URL AL
      // =========================

      const { data: publicUrlData } = supabase.storage
        .from("bookimages")
        .getPublicUrl(filePath);

      const coverUrl = publicUrlData.publicUrl;

      if (!coverUrl) {
        setMessage("Kapak URL'si oluşturulamadı.");
        return;
      }

      // =========================
      // KİTABI DATABASE'E EKLE
      // =========================

      const { error: bookError } = await supabase
        .from("books")
        .insert({
          title: newTitle.trim(),
          slug: cleanSlug,
          description: newDescription.trim() || null,
          cover_url: coverUrl,
          background_video_url: newVideoUrl.trim() || null,
        });

      if (bookError) {
        console.error("Kitap ekleme hatası:", bookError);

        setMessage(
          "Kapak yüklendi ama kitap database'e eklenemedi: " +
            bookError.message
        );

        return;
      }

      // =========================
      // FORMU TEMİZLE
      // =========================

      setNewTitle("");
      setNewSlug("");
      setNewDescription("");
      setNewCoverFile(null);
      setNewVideoUrl("");

      const fileInput = document.getElementById(
        "book-cover-input"
      ) as HTMLInputElement | null;

      if (fileInput) {
        fileInput.value = "";
      }

      await loadBooks();

      setMessage(
        "✅ Kitap ve kapağı başarıyla eklendi! 📚🎉"
      );
    } catch (error) {
      console.error("Kitap ekleme hatası:", error);

      const errorMessage =
        error instanceof Error ? error.message : String(error);

      setMessage(
        "Beklenmeyen hata: " + errorMessage
      );
    } finally {
      setAddingBook(false);
    }
  }

  // =========================
  // KİTAP DÜZENLEME
  // =========================

  function startEditBook(book: Book) {
    setEditingBook(book);
    setEditTitle(book.title);
    setEditSlug(book.slug);
    setEditDescription(book.description ?? "");
    setEditVideoUrl(book.background_video_url ?? "");
    setEditCoverFile(null);
    setMessage("");
  }

  async function updateBook() {
    if (!editingBook) {
      setMessage("Düzenlenecek kitap bulunamadı.");
      return;
    }

    if (!editTitle.trim() || !editSlug.trim()) {
      setMessage("Kitap adı ve slug boş bırakılamaz.");
      return;
    }

    // Eğer yeni kapak seçildiyse kontrol et
    if (editCoverFile) {
      const coverError = validateCoverFile(editCoverFile);

      if (coverError) {
        setMessage(coverError);
        return;
      }
    }

    setUpdatingBook(true);
    setMessage("Kitap güncelleniyor...");

    try {
      const cleanSlug = editSlug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-+|-+$/g, "");

      if (!cleanSlug) {
        setMessage("Geçerli bir slug gir.");
        return;
      }

      let coverUrl = editingBook.cover_url;

      // =========================
      // YENİ KAPAK VARSA YÜKLE
      // =========================

      if (editCoverFile) {
        const extension =
          editCoverFile.name.split(".").pop()?.toLowerCase() || "jpg";

        const filePath = `${cleanSlug}/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("bookimages")
          .upload(filePath, editCoverFile, {
            cacheControl: "3600",
            contentType: editCoverFile.type,
            upsert: false,
          });

        if (uploadError) {
          console.error(
            "Yeni kapak yükleme hatası:",
            uploadError
          );

          setMessage(
            "Yeni kapak yüklenemedi: " +
              uploadError.message
          );

          return;
        }

        const { data: publicUrlData } = supabase.storage
          .from("bookimages")
          .getPublicUrl(filePath);

        coverUrl = publicUrlData.publicUrl;

        if (!coverUrl) {
          setMessage("Yeni kapak URL'si oluşturulamadı.");
          return;
        }
      }

      // =========================
      // SLUG DEĞİŞTİYSE BÖLÜMLERİ GÜNCELLE
      // =========================

      if (cleanSlug !== editingBook.slug) {
        const { error: chaptersError } = await supabase
          .from("chapters")
          .update({
            book_slug: cleanSlug,
          })
          .eq("book_slug", editingBook.slug);

        if (chaptersError) {
          setMessage(
            "Bölümlerin slug bilgisi güncellenemedi: " +
              chaptersError.message
          );

          return;
        }
      }

      // =========================
      // KİTABI GÜNCELLE
      // =========================

      const { error } = await supabase
        .from("books")
        .update({
          title: editTitle.trim(),
          slug: cleanSlug,
          description: editDescription.trim() || null,
          background_video_url:
            editVideoUrl.trim() || null,
          cover_url: coverUrl,
        })
        .eq("id", editingBook.id);

      if (error) {
        setMessage(
          "Kitap güncellenemedi: " + error.message
        );

        return;
      }

      setEditingBook(null);
      setEditCoverFile(null);

      await loadBooks();

      setMessage("✅ Kitap başarıyla güncellendi!");
    } catch (error) {
      console.error(
        "Kitap güncelleme hatası:",
        error
      );

      const errorMessage =
        error instanceof Error ? error.message : String(error);

      setMessage(
        "Kitap güncellenirken hata oluştu: " +
          errorMessage
      );
    } finally {
      setUpdatingBook(false);
    }
  }

  // =========================
  // KİTAP SİL
  // =========================

  async function deleteBook(book: Book) {
    const confirmed = window.confirm(
      `"${book.title}" kitabını ve bu kitaba ait TÜM bölümleri silmek istediğine emin misin?`
    );

    if (!confirmed) return;

    setDeletingBookId(book.id);
    setMessage("Kitap siliniyor...");

    try {
      const { error: chaptersError } = await supabase
        .from("chapters")
        .delete()
        .eq("book_slug", book.slug);

      if (chaptersError) {
        setMessage(
          "Bölümler silinemedi: " +
            chaptersError.message
        );

        return;
      }

      const { error: bookError } = await supabase
        .from("books")
        .delete()
        .eq("id", book.id);

      if (bookError) {
        setMessage(
          "Kitap silinemedi: " +
            bookError.message
        );

        return;
      }

      if (selectedBook?.id === book.id) {
        setSelectedBook(null);
        setChapters([]);
      }

      await loadBooks();

      setMessage(
        `✅ "${book.title}" ve tüm bölümleri silindi.`
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);

      setMessage(
        "Kitap silinirken hata oluştu: " +
          errorMessage
      );
    } finally {
      setDeletingBookId(null);
    }
  }

  // =========================
  // YENİ BÖLÜM
  // =========================

  async function saveChapter() {
    if (!selectedBook) {
      setMessage("Önce bir kitap seç.");
      return;
    }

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

    const number = Number(chapterNumber);

    if (!Number.isInteger(number) || number <= 0) {
      setMessage(
        "Bölüm numarası 1 veya daha büyük olmalı."
      );

      return;
    }

    setSaving(true);
    setMessage("Bölüm kaydediliyor...");

    try {
      const { error } = await supabase
        .from("chapters")
        .insert({
          book_slug: selectedBook.slug,
          chapter_slug:
            `${selectedBook.slug}-bolum-${number}`,
          chapter_number: number,
          title: chapterTitle.trim(),
          content: chapterContent.trim(),
        });

      if (error) {
        setMessage(
          "Bölüm eklenemedi: " +
            error.message
        );

        return;
      }

      setChapterNumber("");
      setChapterTitle("");
      setChapterContent("");

      if (editorRef.current) {
        editorRef.current.innerHTML = "";
      }

      await reloadChapters(selectedBook.slug);

      setMessage(
        "✅ Bölüm başarıyla eklendi!"
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);

      setMessage(
        "Bölüm eklenirken hata oluştu: " +
          errorMessage
      );
    } finally {
      setSaving(false);
    }
  }

  // =========================
  // BÖLÜM DÜZENLEME
  // =========================

  function startEditChapter(chapter: Chapter) {
    setEditingChapter(chapter);
    setEditChapterNumber(
      String(chapter.chapter_number)
    );
    setEditChapterTitle(chapter.title);
    setEditChapterContent(chapter.content);
    setMessage("");

    setTimeout(() => {
      if (editEditorRef.current) {
        editEditorRef.current.innerHTML =
          chapter.content;
      }
    }, 0);
  }

  async function updateChapter() {
    if (!editingChapter) {
      setMessage(
        "❌ Düzenlenecek bölüm bulunamadı."
      );

      return;
    }

    if (
      !editChapterNumber ||
      !editChapterTitle.trim() ||
      !editChapterContent.trim()
    ) {
      setMessage(
        "❌ Bölüm bilgilerini eksiksiz doldur."
      );

      return;
    }

    const number = Number(editChapterNumber);

    if (!Number.isInteger(number) || number <= 0) {
      setMessage(
        "❌ Bölüm numarası 1 veya daha büyük olmalı."
      );

      return;
    }

    setUpdatingChapter(true);
    setMessage(
      "⏳ Bölüm güncelleniyor..."
    );

    try {
      const updatedContent =
        editEditorRef.current?.innerHTML?.trim() ||
        editChapterContent.trim();

      const { error } = await supabase
        .from("chapters")
        .update({
          chapter_number: number,
          chapter_slug:
            `${editingChapter.book_slug}-bolum-${number}`,
          title: editChapterTitle.trim(),
          content: updatedContent,
        })
        .eq("id", editingChapter.id);

      if (error) {
        setMessage(
          "❌ Bölüm güncellenemedi: " +
            error.message
        );

        return;
      }

      const {
        data: updatedChapter,
        error: verifyError,
      } = await supabase
        .from("chapters")
        .select("*")
        .eq("id", editingChapter.id)
        .maybeSingle();

      if (verifyError || !updatedChapter) {
        setMessage(
          "⚠️ Bölüm güncellendi ancak kontrol sırasında sorun oluştu."
        );

        return;
      }

      setEditingChapter(null);

      if (selectedBook) {
        await reloadChapters(
          selectedBook.slug
        );
      }

      setMessage(
        "✅ BÖLÜM BAŞARIYLA GÜNCELLENDİ VE KAYDEDİLDİ!"
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);

      setMessage(
        "❌ Bölüm güncellenirken hata oluştu: " +
          errorMessage
      );
    } finally {
      setUpdatingChapter(false);
    }
  }

  // =========================
  // BÖLÜM SİL
  // =========================

  async function deleteChapter(
    chapter: Chapter
  ) {
    const confirmed = window.confirm(
      `"${chapter.title}" bölümünü silmek istediğine emin misin?`
    );

    if (!confirmed) return;

    setDeletingChapterId(chapter.id);
    setMessage("Bölüm siliniyor...");

    try {
      const { error } = await supabase
        .from("chapters")
        .delete()
        .eq("id", chapter.id);

      if (error) {
        setMessage(
          "Bölüm silinemedi: " +
            error.message
        );

        return;
      }

      if (selectedBook) {
        await reloadChapters(
          selectedBook.slug
        );
      }

      setMessage(
        "✅ Bölüm başarıyla silindi."
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);

      setMessage(
        "Bölüm silinirken hata oluştu: " +
          errorMessage
      );
    } finally {
      setDeletingChapterId(null);
    }
  }

  // =========================
  // YORUM SİL
  // =========================

  async function deleteComment(
    comment: Comment
  ) {
    const confirmed = window.confirm(
      "Bu yorumu silmek istediğine emin misin?"
    );

    if (!confirmed) return;

    setDeletingCommentId(comment.id);
    setMessage("Yorum siliniyor...");

    try {
      const { error } = await supabase
        .from("comments")
        .delete()
        .eq("id", comment.id);

      if (error) {
        console.error(
          "Yorum silme hatası:",
          error
        );

        setMessage(
          "❌ Yorum silinemedi: " +
            error.message
        );

        return;
      }

      setComments((current) =>
        current.filter(
          (item) => item.id !== comment.id
        )
      );

      setMessage(
        "✅ Yorum başarıyla silindi."
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);

      setMessage(
        "Yorum silinirken hata oluştu: " +
          errorMessage
      );
    } finally {
      setDeletingCommentId(null);
    }
  }

  // =========================
  // YORUM METNİ
  // =========================

  function getCommentText(
    comment: Comment
  ) {
    const possibleFields = [
      "content",
      "comment",
      "text",
      "message",
      "body",
    ];

    for (const field of possibleFields) {
      const value = comment[field];

      if (
        typeof value === "string" &&
        value.trim()
      ) {
        return value;
      }
    }

    return "Yorum metni görüntülenemiyor.";
  }

  function getCommentAuthor(
    comment: Comment
  ) {
    const possibleFields = [
      "name",
      "username",
      "author",
      "author_name",
      "display_name",
    ];

    for (const field of possibleFields) {
      const value = comment[field];

      if (
        typeof value === "string" &&
        value.trim()
      ) {
        return value;
      }
    }

    return "Okur";
  }

  return (
    <main className="min-h-screen bg-black p-8 text-white">
      <div className="mx-auto max-w-6xl">

        {/* ========================= */}
        {/* BAŞLIK */}
        {/* ========================= */}

        <div>
          <h1 className="text-4xl font-bold">
            Aynırva Books
          </h1>

          <p className="mt-2 text-gray-400">
            Yönetim Paneli
          </p>
        </div>

        {/* ========================= */}
        {/* YENİ KİTAP */}
        {/* ========================= */}

        <section className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-6">

          <p className="text-xs uppercase tracking-[0.4em] text-gray-500">
            Kitap Yönetimi
          </p>

          <h2 className="mt-2 text-2xl font-bold">
            Yeni Kitap Ekle
          </h2>

          <div className="mt-6 grid gap-4 md:grid-cols-2">

            <input
              type="text"
              value={newTitle}
              onChange={(e) =>
                setNewTitle(e.target.value)
              }
              placeholder="Kitap adı"
              className="w-full rounded-xl border border-white/10 bg-white/5 p-4 text-white outline-none"
            />

            <input
              type="text"
              value={newSlug}
              onChange={(e) =>
                setNewSlug(e.target.value)
              }
              placeholder="Slug — örn: derin-sular-zemheri"
              className="w-full rounded-xl border border-white/10 bg-white/5 p-4 text-white outline-none"
            />

            <textarea
              value={newDescription}
              onChange={(e) =>
                setNewDescription(
                  e.target.value
                )
              }
              placeholder="Kitap açıklaması"
              className="min-h-32 w-full rounded-xl border border-white/10 bg-white/5 p-4 text-white outline-none md:col-span-2"
            />

            {/* ========================= */}
            {/* KAPAK SEÇME */}
            {/* ========================= */}

            <div className="rounded-xl border border-white/10 bg-white/5 p-4">

              <label
                htmlFor="book-cover-input"
                className="mb-3 block text-sm font-medium text-gray-300"
              >
                Kitap Kapağı
              </label>

              <input
                id="book-cover-input"
                type="file"
                accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  const file =
                    e.target.files?.[0] ?? null;

                  setNewCoverFile(file);

                  if (file) {
                    const error =
                      validateCoverFile(file);

                    if (error) {
                      setMessage(error);
                    } else {
                      setMessage(
                        `✅ Kapak seçildi: ${file.name}`
                      );
                    }
                  }
                }}
                className="w-full cursor-pointer text-sm text-gray-300 file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-white file:px-4 file:py-2 file:font-semibold file:text-black"
              />

              {newCoverFile && (
                <div className="mt-3 rounded-lg border border-white/10 bg-black/30 p-3">

                  <p className="text-xs text-gray-300">
                    <span className="font-semibold">
                      Seçilen kapak:
                    </span>{" "}
                    {newCoverFile.name}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    Boyut:{" "}
                    {(
                      newCoverFile.size /
                      1024 /
                      1024
                    ).toFixed(2)}{" "}
                    MB
                  </p>

                </div>
              )}

              <p className="mt-3 text-xs text-gray-500">
                PNG, JPG, JPEG veya WEBP • Maksimum
                10 MB
              </p>

            </div>

            {/* ========================= */}
            {/* VİDEO */}
            {/* ========================= */}

            <input
              type="text"
              value={newVideoUrl}
              onChange={(e) =>
                setNewVideoUrl(
                  e.target.value
                )
              }
              placeholder="Arka plan video URL'si — isteğe bağlı"
              className="w-full rounded-xl border border-white/10 bg-white/5 p-4 text-white outline-none"
            />

          </div>

          <button
            type="button"
            onClick={() => void addBook()}
            disabled={addingBook}
            className="mt-5 rounded-xl bg-white px-6 py-3 font-semibold text-black transition hover:bg-gray-200 disabled:opacity-50"
          >
            {addingBook
              ? "⏳ Kapak yükleniyor..."
              : "📚 Kitabı Yayınla"}
          </button>

        </section>

        {/* ========================= */}
        {/* MESAJ */}
        {/* ========================= */}

        {message && (
          <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-4 text-gray-200">
            {message}
          </div>
        )}

        {/* ========================= */}
        {/* KİTAPLAR */}
        {/* ========================= */}

        <section className="mt-10">

          <p className="text-xs uppercase tracking-[0.4em] text-gray-500">
            Mevcut Kitaplar
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            Kitaplar
          </h2>

          <div className="mt-6 grid gap-5 md:grid-cols-3">

            {books.map((book) => (
              <div
                key={book.id}
                className={`rounded-2xl border p-6 ${
                  selectedBook?.id === book.id
                    ? "border-white bg-white text-black"
                    : "border-white/10 bg-white/5"
                }`}
              >

                <button
                  type="button"
                  onClick={() => {
                    setSelectedBook(book);
                    setMessage("");
                  }}
                  className="w-full text-left"
                >

                  {/* Kapak varsa küçük önizleme */}
                  {book.cover_url && (
                    <div className="mb-4 overflow-hidden rounded-xl">
                      <img
                        src={book.cover_url}
                        alt={book.title}
                        className="h-48 w-full object-cover"
                      />
                    </div>
                  )}

                  <h2 className="text-xl font-semibold">
                    {book.title}
                  </h2>

                  <p className="mt-2 opacity-60">
                    📚 Bölümler
                  </p>

                </button>

                <div className="mt-5 flex flex-wrap gap-2">

                  <button
                    type="button"
                    onClick={() =>
                      startEditBook(book)
                    }
                    className="rounded-lg border border-blue-400/40 px-4 py-2 text-sm text-blue-300"
                  >
                    ✏️ Düzenle
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      void deleteBook(book)
                    }
                    disabled={
                      deletingBookId === book.id
                    }
                    className="rounded-lg border border-red-500/40 px-4 py-2 text-sm text-red-400"
                  >
                    {deletingBookId === book.id
                      ? "Siliniyor..."
                      : "🗑️ Kitabı Sil"}
                  </button>

                </div>

              </div>
            ))}

          </div>

        </section>

        {/* ========================= */}
        {/* KİTAP DÜZENLEME */}
        {/* ========================= */}

        {editingBook && (
          <section className="mt-10 rounded-2xl border border-blue-400/20 bg-blue-400/[0.03] p-6">

            <h2 className="text-2xl font-bold">
              ✏️ Kitabı Düzenle
            </h2>

            <div className="mt-6 grid gap-4 md:grid-cols-2">

              <input
                value={editTitle}
                onChange={(e) =>
                  setEditTitle(e.target.value)
                }
                placeholder="Kitap adı"
                className="rounded-xl border border-white/10 bg-white/5 p-4 text-white outline-none"
              />

              <input
                value={editSlug}
                onChange={(e) =>
                  setEditSlug(e.target.value)
                }
                placeholder="Slug"
                className="rounded-xl border border-white/10 bg-white/5 p-4 text-white outline-none"
              />

              <textarea
                value={editDescription}
                onChange={(e) =>
                  setEditDescription(
                    e.target.value
                  )
                }
                placeholder="Kitap açıklaması"
                className="min-h-32 rounded-xl border border-white/10 bg-white/5 p-4 text-white outline-none md:col-span-2"
              />

              <input
                value={editVideoUrl}
                onChange={(e) =>
                  setEditVideoUrl(
                    e.target.value
                  )
                }
                placeholder="Arka plan video URL'si"
                className="rounded-xl border border-white/10 bg-white/5 p-4 text-white outline-none"
              />

              {/* YENİ KAPAK */}

              <div className="rounded-xl border border-white/10 bg-white/5 p-4">

                <label
                  htmlFor="edit-book-cover-input"
                  className="mb-3 block text-sm font-medium text-gray-300"
                >
                  Yeni Kitap Kapağı
                </label>

                <input
                  id="edit-book-cover-input"
                  type="file"
                  accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                  onChange={(e) => {
                    const file =
                      e.target.files?.[0] ??
                      null;

                    setEditCoverFile(file);

                    if (file) {
                      const error =
                        validateCoverFile(file);

                      if (error) {
                        setMessage(error);
                      } else {
                        setMessage(
                          `✅ Yeni kapak seçildi: ${file.name}`
                        );
                      }
                    }
                  }}
                  className="w-full cursor-pointer text-sm text-gray-300 file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-white file:px-4 file:py-2 file:font-semibold file:text-black"
                />

                {editCoverFile && (
                  <p className="mt-3 text-xs text-gray-400">
                    Yeni kapak:{" "}
                    {editCoverFile.name}
                  </p>
                )}

                <p className="mt-2 text-xs text-gray-500">
                  Yeni kapak seçmezsen mevcut kapak
                  korunur.
                </p>

              </div>

            </div>

            <div className="mt-5 flex gap-3">

              <button
                type="button"
                onClick={() =>
                  void updateBook()
                }
                disabled={updatingBook}
                className="rounded-xl bg-white px-6 py-3 font-semibold text-black"
              >
                {updatingBook
                  ? "⏳ Kapak/Kayıt yükleniyor..."
                  : "💾 Değişiklikleri Kaydet"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditingBook(null);
                  setEditCoverFile(null);
                }}
                className="rounded-xl border border-white/20 px-6 py-3"
              >
                İptal
              </button>

            </div>

          </section>
        )}

        {/* ========================= */}
        {/* SEÇİLİ KİTAP / BÖLÜM */}
        {/* ========================= */}

        {selectedBook && (
          <section className="mt-10">

            <div className="rounded-2xl border border-white/10 p-6">

              <h2 className="text-2xl font-semibold">
                {selectedBook.title} — Yeni Bölüm
              </h2>

              <input
                type="number"
                min="1"
                value={chapterNumber}
                onChange={(e) =>
                  setChapterNumber(
                    e.target.value
                  )
                }
                placeholder="Bölüm numarası"
                className="mt-6 w-full rounded-xl border border-white/10 bg-white/5 p-4 text-white outline-none"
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
                className="mt-4 w-full rounded-xl border border-white/10 bg-white/5 p-4 text-white outline-none"
              />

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
                      formatText(
                        "justifyLeft"
                      )
                    }
                    className="rounded-lg border px-4 py-2"
                  >
                    ⬅
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      formatText(
                        "justifyCenter"
                      )
                    }
                    className="rounded-lg border px-4 py-2"
                  >
                    ↔
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      formatText(
                        "justifyRight"
                      )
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
                      editorRef.current
                        ?.innerHTML ?? ""
                    )
                  }
                  className="min-h-64 w-full bg-white/5 p-4 text-white outline-none"
                />

              </div>

              <button
                type="button"
                onClick={() =>
                  void saveChapter()
                }
                disabled={saving}
                className="mt-5 rounded-xl bg-white px-5 py-3 font-semibold text-black"
              >
                {saving
                  ? "Kaydediliyor..."
                  : "Bölümü Kaydet"}
              </button>

            </div>

            {/* ========================= */}
            {/* BÖLÜMLER */}
            {/* ========================= */}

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
                      className="flex flex-col gap-4 rounded-xl border border-white/10 p-4 md:flex-row md:items-center md:justify-between"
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

                      <div className="flex flex-wrap gap-2">

                        <button
                          type="button"
                          onClick={() =>
                            startEditChapter(
                              chapter
                            )
                          }
                          className="rounded-lg border border-blue-400/40 px-4 py-2 text-blue-300"
                        >
                          ✏️ Düzenle
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            void deleteChapter(
                              chapter
                            )
                          }
                          disabled={
                            deletingChapterId ===
                            chapter.id
                          }
                          className="rounded-lg border border-red-500/40 px-4 py-2 text-red-400"
                        >
                          {deletingChapterId ===
                          chapter.id
                            ? "Siliniyor..."
                            : "🗑️ Sil"}
                        </button>

                      </div>

                    </div>
                  ))
                )}

              </div>

            </div>

            {/* ========================= */}
            {/* BÖLÜM DÜZENLE */}
            {/* ========================= */}

            {editingChapter && (
              <div className="mt-8 rounded-2xl border border-blue-400/20 bg-blue-400/[0.03] p-6">

                <h2 className="text-2xl font-bold">
                  ✏️ Bölümü Düzenle
                </h2>

                <input
                  type="number"
                  min="1"
                  value={editChapterNumber}
                  onChange={(e) =>
                    setEditChapterNumber(
                      e.target.value
                    )
                  }
                  placeholder="Bölüm numarası"
                  className="mt-6 w-full rounded-xl border border-white/10 bg-white/5 p-4 text-white outline-none"
                />

                <input
                  type="text"
                  value={editChapterTitle}
                  onChange={(e) =>
                    setEditChapterTitle(
                      e.target.value
                    )
                  }
                  placeholder="Bölüm başlığı"
                  className="mt-4 w-full rounded-xl border border-white/10 bg-white/5 p-4 text-white outline-none"
                />

                <div className="mt-4 overflow-hidden rounded-xl border border-white/10">

                  <div className="flex flex-wrap gap-2 border-b border-white/10 bg-white/5 p-3">

                    <button
                      type="button"
                      onClick={() =>
                        formatEditText(
                          "bold"
                        )
                      }
                      className="rounded-lg border px-4 py-2 font-bold"
                    >
                      B
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        formatEditText(
                          "italic"
                        )
                      }
                      className="rounded-lg border px-4 py-2 italic"
                    >
                      I
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        formatEditText(
                          "underline"
                        )
                      }
                      className="rounded-lg border px-4 py-2 underline"
                    >
                      U
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        formatEditText(
                          "justifyLeft"
                        )
                      }
                      className="rounded-lg border px-4 py-2"
                    >
                      ⬅
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        formatEditText(
                          "justifyCenter"
                        )
                      }
                      className="rounded-lg border px-4 py-2"
                    >
                      ↔
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        formatEditText(
                          "justifyRight"
                        )
                      }
                      className="rounded-lg border px-4 py-2"
                    >
                      ➡
                    </button>

                  </div>

                  <div
                    ref={editEditorRef}
                    contentEditable
                    suppressContentEditableWarning
                    onInput={() =>
                      setEditChapterContent(
                        editEditorRef.current
                          ?.innerHTML ?? ""
                      )
                    }
                    className="min-h-64 w-full bg-white/5 p-4 text-white outline-none"
                  />

                </div>

                <div className="mt-5 flex gap-3">

                  <button
                    type="button"
                    onClick={() =>
                      void updateChapter()
                    }
                    disabled={updatingChapter}
                    className="rounded-xl bg-white px-6 py-3 font-semibold text-black"
                  >
                    {updatingChapter
                      ? "⏳ Güncelleniyor..."
                      : "💾 Bölümü Güncelle"}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setEditingChapter(
                        null
                      )
                    }
                    className="rounded-xl border border-white/20 px-6 py-3"
                  >
                    İptal
                  </button>

                </div>

              </div>
            )}

          </section>
        )}

        {/* ========================= */}
        {/* YORUM YÖNETİMİ */}
        {/* ========================= */}

        <section className="mt-12 rounded-2xl border border-white/10 bg-white/[0.03] p-6">

          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">

            <div>

              <p className="text-xs uppercase tracking-[0.4em] text-gray-500">
                Okur Etkileşimleri
              </p>

              <h2 className="mt-2 text-3xl font-bold">
                💬 Yorumlar
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Buradan okurların yaptığı
                yorumları görebilir ve
                istemediğin yorumları
                silebilirsin.
              </p>

            </div>

            <button
              type="button"
              onClick={() =>
                void loadComments()
              }
              disabled={loadingComments}
              className="rounded-xl border border-white/20 px-5 py-3 text-sm disabled:opacity-50"
            >
              {loadingComments
                ? "Yükleniyor..."
                : "🔄 Yorumları Yenile"}
            </button>

          </div>

          <div className="mt-6 space-y-4">

            {loadingComments ? (
              <p className="text-gray-500">
                Yorumlar yükleniyor...
              </p>
            ) : comments.length === 0 ? (
              <p className="rounded-xl border border-white/10 p-5 text-gray-500">
                Henüz yorum yok.
              </p>
            ) : (
              comments.map((comment) => (
                <div
                  key={comment.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
                >

                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">

                    <div className="min-w-0 flex-1">

                      <div className="flex flex-wrap items-center gap-3">

                        <p className="font-semibold">
                          {getCommentAuthor(
                            comment
                          )}
                        </p>

                        {comment.created_at && (
                          <p className="text-xs text-gray-500">
                            {new Date(
                              comment.created_at
                            ).toLocaleString(
                              "tr-TR"
                            )}
                          </p>
                        )}

                      </div>

                      <p className="mt-3 whitespace-pre-wrap break-words text-gray-300">
                        {getCommentText(
                          comment
                        )}
                      </p>

                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        void deleteComment(
                          comment
                        )
                      }
                      disabled={
                        deletingCommentId ===
                        comment.id
                      }
                      className="shrink-0 rounded-xl border border-red-500/40 px-4 py-2 text-sm text-red-400 disabled:opacity-50"
                    >
                      {deletingCommentId ===
                      comment.id
                        ? "Siliniyor..."
                        : "🗑️ Yorumu Sil"}
                    </button>

                  </div>

                </div>
              ))
            )}

          </div>

        </section>

      </div>
    </main>
  );
}