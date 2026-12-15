"use client";

import { useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  GripVertical,
  ImagePlus,
  Loader2,
  Star,
  Trash2,
} from "lucide-react";
import type { PropertyImageWithUrl } from "@/types/database";

export interface QueuedImageItem {
  tempId: string;
  file: File;
  previewUrl: string;
  isPrimary: boolean;
}

interface UploadProgressItem {
  name: string;
  percent: number;
  error?: string;
}

/**
 * Strips EXIF/GPS metadata in-browser by re-rendering the image onto a canvas
 * before uploading. Server `sharp` processing also strips metadata as defense in depth.
 */
export async function stripExifInBrowser(file: File): Promise<File> {
  if (typeof window === "undefined") return file;
  if (!file.type.startsWith("image/")) return file;

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      try {
        const maxDim = 2200;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl);
            if (!blob) {
              resolve(file);
              return;
            }
            const baseName = file.name.replace(/\.[^.]+$/, "");
            resolve(
              new File([blob], `${baseName}.webp`, { type: "image/webp" })
            );
          },
          "image/webp",
          0.88
        );
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

export function uploadImageWithProgress(
  propertyId: string,
  file: File,
  altText: string,
  onProgress: (percent: number) => void
): Promise<PropertyImageWithUrl> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/admin/properties/${propertyId}/images`);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const pct = Math.round((event.loaded / event.total) * 100);
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      try {
        const parsed = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && parsed.image) {
          resolve(parsed.image);
        } else {
          reject(new Error(parsed.error || "Erro no upload da fotografia."));
        }
      } catch {
        reject(new Error("Resposta inválida ao enviar fotografia."));
      }
    };

    xhr.onerror = () => reject(new Error("Falha de conexão ao enviar fotografia."));

    const formData = new FormData();
    formData.append("file", file);
    formData.append("alt_text", altText);
    xhr.send(formData);
  });
}

interface PropertyImageManagerProps {
  propertyId?: string;
  propertyTitle: string;
  images: PropertyImageWithUrl[];
  onImagesChange: (next: PropertyImageWithUrl[]) => void;
  queuedImages: QueuedImageItem[];
  onQueuedImagesChange: (next: QueuedImageItem[]) => void;
}

export function PropertyImageManager({
  propertyId,
  propertyTitle,
  images,
  onImagesChange,
  queuedImages,
  onQueuedImagesChange,
}: PropertyImageManagerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [uploads, setUploads] = useState<UploadProgressItem[]>([]);
  const [busyAction, setBusyAction] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleFilesSelected(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg(null);
    const files = Array.from(fileList);

    if (!propertyId) {
      // Modo novo imóvel: fila local antes do primeiro salvamento
      const processed = await Promise.all(files.map((f) => stripExifInBrowser(f)));
      const hasPrimaryAlready = queuedImages.some((q) => q.isPrimary);
      const added: QueuedImageItem[] = processed.map((file, idx) => ({
        tempId: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        isPrimary: !hasPrimaryAlready && idx === 0,
      }));
      onQueuedImagesChange([...queuedImages, ...added]);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    // Modo edição: upload imediato com progresso e remoção de EXIF
    const progressState: UploadProgressItem[] = files.map((f) => ({
      name: f.name,
      percent: 0,
    }));
    setUploads(progressState);

    const newlyUploaded: PropertyImageWithUrl[] = [];

    for (let i = 0; i < files.length; i += 1) {
      const original = files[i];
      try {
        const cleanFile = await stripExifInBrowser(original);
        const uploaded = await uploadImageWithProgress(
          propertyId,
          cleanFile,
          propertyTitle || original.name,
          (pct) => {
            setUploads((prev) =>
              prev.map((item, idx) =>
                idx === i ? { ...item, percent: pct } : item
              )
            );
          }
        );
        newlyUploaded.push(uploaded);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Erro ao enviar foto.";
        setUploads((prev) =>
          prev.map((item, idx) =>
            idx === i ? { ...item, error: message } : item
          )
        );
        setErrorMsg(message);
      }
    }

    if (newlyUploaded.length > 0) {
      onImagesChange([...images, ...newlyUploaded]);
    }
    setTimeout(() => setUploads([]), 1600);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function persistOrder(nextList: PropertyImageWithUrl[], primaryId?: string) {
    if (!propertyId) return;
    setBusyAction(true);
    try {
      const res = await fetch(`/api/admin/properties/${propertyId}/images`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderedIds: nextList.map((img) => img.id),
          primaryId,
        }),
      });
      if (!res.ok) {
        throw new Error("Não foi possível salvar a ordenação.");
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Erro ao atualizar ordem."
      );
    } finally {
      setBusyAction(false);
    }
  }

  async function handleSetPrimary(targetId: string) {
    if (!propertyId) {
      onQueuedImagesChange(
        queuedImages.map((q) => ({
          ...q,
          isPrimary: q.tempId === targetId,
        }))
      );
      return;
    }

    const next = images.map((img) => ({
      ...img,
      is_primary: img.id === targetId,
    }));
    onImagesChange(next);
    await persistOrder(next, targetId);
  }

  async function handleMove(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;

    if (!propertyId) {
      if (targetIndex < 0 || targetIndex >= queuedImages.length) return;
      const copy = [...queuedImages];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, moved);
      onQueuedImagesChange(copy);
      return;
    }

    if (targetIndex < 0 || targetIndex >= images.length) return;
    const copy = [...images];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    const reindexed = copy.map((item, idx) => ({ ...item, sort_order: idx }));
    onImagesChange(reindexed);
    await persistOrder(reindexed);
  }

  async function handleDrop(dropIndex: number) {
    if (dragIndex === null || dragIndex === dropIndex) {
      setDragIndex(null);
      return;
    }

    if (!propertyId) {
      const copy = [...queuedImages];
      const [moved] = copy.splice(dragIndex, 1);
      copy.splice(dropIndex, 0, moved);
      onQueuedImagesChange(copy);
      setDragIndex(null);
      return;
    }

    const copy = [...images];
    const [moved] = copy.splice(dragIndex, 1);
    copy.splice(dropIndex, 0, moved);
    const reindexed = copy.map((item, idx) => ({ ...item, sort_order: idx }));
    onImagesChange(reindexed);
    setDragIndex(null);
    await persistOrder(reindexed);
  }

  async function handleDelete(targetId: string) {
    if (!propertyId) {
      const target = queuedImages.find((q) => q.tempId === targetId);
      if (target) URL.revokeObjectURL(target.previewUrl);
      const remaining = queuedImages.filter((q) => q.tempId !== targetId);
      if (target?.isPrimary && remaining[0]) {
        remaining[0] = { ...remaining[0], isPrimary: true };
      }
      onQueuedImagesChange(remaining);
      return;
    }

    setBusyAction(true);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `/api/admin/properties/${propertyId}/images?imageId=${encodeURIComponent(
          targetId
        )}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || "Erro ao excluir fotografia.");
      }
      const deleted = images.find((i) => i.id === targetId);
      const remaining = images.filter((i) => i.id !== targetId);
      if (deleted?.is_primary && remaining[0]) {
        remaining[0] = { ...remaining[0], is_primary: true };
      }
      onImagesChange(remaining);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Erro ao remover fotografia."
      );
    } finally {
      setBusyAction(false);
    }
  }

  const displayList = propertyId
    ? images.map((img) => ({
        id: img.id,
        url: img.url,
        isPrimary: img.is_primary,
        label: img.alt_text || "Fotografia do imóvel",
      }))
    : queuedImages.map((q) => ({
        id: q.tempId,
        url: q.previewUrl,
        isPrimary: q.isPrimary,
        label: q.file.name,
      }));

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#23262B]">
            Galeria de Fotografias ({displayList.length})
          </p>
          <p className="text-xs text-[#64635E]">
            Metadados EXIF/GPS são removidos automaticamente. Arraste ou use os
            botões para reordenar; defina a foto principal de capa.
          </p>
        </div>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
          onChange={(e) => handleFilesSelected(e.target.files)}
          className="hidden"
          id="property-images-input"
        />
        <label
          htmlFor="property-images-input"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-[#1E3A5F] text-[#1E3A5F] text-sm font-medium hover:bg-[#1E3A5F] hover:text-white transition-colors cursor-pointer shrink-0"
        >
          <ImagePlus className="w-4 h-4" />
          <span>Adicionar fotografias</span>
        </label>
      </div>

      {errorMsg && (
        <div className="rounded border border-red-200 bg-red-50 p-3 text-xs text-red-800">
          {errorMsg}
        </div>
      )}

      {uploads.length > 0 && (
        <div className="space-y-2 bg-[#FAF8F4] border border-[#E2DBD0] rounded p-3">
          {uploads.map((up, idx) => (
            <div key={`${up.name}-${idx}`} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="truncate text-[#23262B]">{up.name}</span>
                <span className="text-[#4A6B8A] font-medium">
                  {up.error ? up.error : `${up.percent}%`}
                </span>
              </div>
              <div className="h-1.5 w-full bg-[#E6DFD1] rounded overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    up.error ? "bg-red-600" : "bg-[#1E3A5F]"
                  }`}
                  style={{ width: `${up.percent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {displayList.length === 0 ? (
        <div className="border border-dashed border-[#D5C3A1] bg-[#FAF8F4] rounded p-8 text-center">
          <p className="text-sm text-[#64635E]">
            Nenhuma fotografia adicionada ainda.
          </p>
          <p className="text-xs text-[#64635E] mt-1">
            Recomendamos imagens horizontais de alta resolução (JPG, PNG, WebP
            ou AVIF até 10 MB).
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayList.map((item, idx) => (
            <div
              key={item.id}
              draggable
              onDragStart={() => setDragIndex(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(idx)}
              className={`group rounded border bg-white overflow-hidden transition-shadow ${
                item.isPrimary
                  ? "border-[#B89B6A] ring-1 ring-[#B89B6A]"
                  : "border-[#E2DBD0]"
              }`}
            >
              <div className="relative aspect-[16/10] bg-[#EAE3D5]">
                {item.url && (
                  <img
                    src={item.url}
                    alt={item.label}
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute top-2 left-2 flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-black/60 text-white text-[11px]">
                    <GripVertical className="w-3 h-3" />
                    #{idx + 1}
                  </span>
                  {item.isPrimary && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#B89B6A] text-white text-[11px] font-medium">
                      <Star className="w-3 h-3 fill-white" />
                      Capa
                    </span>
                  )}
                </div>
              </div>

              <div className="p-2.5 flex items-center justify-between gap-1 border-t border-[#EFEAE0]">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={busyAction || idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    aria-label="Mover fotografia para posição anterior"
                    className="p-1.5 rounded border border-[#E2DBD0] text-[#64635E] hover:text-[#1E3A5F] disabled:opacity-40"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={busyAction || idx === displayList.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    aria-label="Mover fotografia para próxima posição"
                    className="p-1.5 rounded border border-[#E2DBD0] text-[#64635E] hover:text-[#1E3A5F] disabled:opacity-40"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  {!item.isPrimary && (
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={() => handleSetPrimary(item.id)}
                      className="px-2.5 py-1 rounded text-xs border border-[#E2DBD0] text-[#1E3A5F] hover:bg-[#F5F2EB]"
                    >
                      Definir capa
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={() => handleDelete(item.id)}
                    aria-label="Excluir fotografia"
                    className="p-1.5 rounded border border-[#E2DBD0] text-red-700 hover:bg-red-50"
                  >
                    {busyAction ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
