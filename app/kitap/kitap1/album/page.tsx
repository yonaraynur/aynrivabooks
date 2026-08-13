"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Photo = {
  id: number;
  image_url: string;
  caption: string | null;
};

export default function AlbumPage() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [selected, setSelected] = useState<number | null>(null);

  async function getPhotos() {
    const { data, error } = await supabase
      .from("album_photos")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setPhotos(data);
    }
  }

  useEffect(() => {
    getPhotos();
  }, []);

  function nextPhoto() {
    if (selected === null || photos.length === 0) return;
    setSelected((selected + 1) % photos.length);
  }

  function previousPhoto() {
    if (selected === null || photos.length === 0) return;
    setSelected((selected - 1 + photos.length) % photos.length);
  }

  return (
    <main className="min-h-screen bg-black px-6 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-4xl font-bold">
          Kitap 1
        </h1>

        <p className="mt-2 text-gray-400">
          Fotoğraf Albümü
        </p>

        {photos.length === 0 ? (
          <p className="mt-10 text-gray-500">
            Henüz fotoğraf eklenmemiş.
          </p>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
            {photos.map((photo, index) => (
              <button
                key={photo.id}
                onClick={() => setSelected(index)}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-white/5 text-left"
              >
                <img
                  src={photo.image_url}
                  alt={photo.caption || "Kitap 1 fotoğrafı"}
                  className="h-72 w-full object-cover transition duration-500 group-hover:scale-105"
                />

                {photo.caption && (
                  <p className="p-3 text-sm text-gray-300">
                    {photo.caption}
                  </p>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {selected !== null && photos[selected] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-6"
          onClick={() => setSelected(null)}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              previousPhoto();
            }}
            className="absolute left-4 text-4xl text-white"
          >
            ‹
          </button>

          <div
            className="max-h-[90vh] max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={photos[selected].image_url}
              alt={photos[selected].caption || "Kitap 1 fotoğrafı"}
              className="max-h-[80vh] max-w-full rounded-xl object-contain"
            />

            {photos[selected].caption && (
              <p className="mt-4 text-center text-gray-300">
                {photos[selected].caption}
              </p>
            )}
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              nextPhoto();
            }}
            className="absolute right-4 text-4xl text-white"
          >
            ›
          </button>

          <button
            onClick={() => setSelected(null)}
            className="absolute right-5 top-4 text-2xl text-white"
          >
            ×
          </button>
        </div>
      )}
    </main>
  );
}