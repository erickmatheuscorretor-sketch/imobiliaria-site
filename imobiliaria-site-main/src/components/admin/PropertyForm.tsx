"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  Loader2,
  MapPin,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import {
  PropertyImageManager,
  uploadImageWithProgress,
  type QueuedImageItem,
} from "@/components/admin/PropertyImageManager";
import { PropertyPreviewModal } from "@/components/admin/PropertyPreviewModal";
import { PROPERTY_TYPE_LABELS } from "@/lib/constants";
import type {
  AdminPropertyDetail,
  LocationPrecision,
  PropertyImageWithUrl,
  PropertyPurpose,
  PropertyStatus,
  PropertyType,
} from "@/types/database";

interface PropertyFormProps {
  initialProperty?: AdminPropertyDetail;
}

export function PropertyForm({ initialProperty }: PropertyFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialProperty);

  const [title, setTitle] = useState(initialProperty?.title ?? "");
  const [code, setCode] = useState(initialProperty?.code ?? "");
  const [slug, setSlug] = useState(initialProperty?.slug ?? "");
  const [propertyType, setPropertyType] = useState<PropertyType>(
    initialProperty?.property_type ?? "casa"
  );
  const [purpose, setPurpose] = useState<PropertyPurpose>(
    initialProperty?.purpose ?? "venda"
  );
  const [status, setStatus] = useState<PropertyStatus>(
    initialProperty?.status ?? "disponivel"
  );
  const [featured, setFeatured] = useState(initialProperty?.featured ?? false);

  const [price, setPrice] = useState(
    initialProperty ? String(initialProperty.price) : ""
  );
  const [condoFee, setCondoFee] = useState(
    initialProperty?.condo_fee != null ? String(initialProperty.condo_fee) : ""
  );
  const [iptu, setIptu] = useState(
    initialProperty?.iptu != null ? String(initialProperty.iptu) : ""
  );

  // Localização
  const [cep, setCep] = useState(initialProperty?.private_location?.cep ?? "");
  const [street, setStreet] = useState(
    initialProperty?.private_location?.street ?? ""
  );
  const [streetNumber, setStreetNumber] = useState(
    initialProperty?.private_location?.street_number ?? ""
  );
  const [neighborhood, setNeighborhood] = useState(
    initialProperty?.neighborhood ?? ""
  );
  const [city, setCity] = useState(
    initialProperty?.city ?? "Presidente Prudente"
  );
  const [stateUf, setStateUf] = useState(initialProperty?.state ?? "SP");
  const [latitude, setLatitude] = useState(
    initialProperty?.private_location?.exact_latitude != null
      ? String(initialProperty.private_location.exact_latitude)
      : initialProperty?.public_latitude != null
        ? String(initialProperty.public_latitude)
        : ""
  );
  const [longitude, setLongitude] = useState(
    initialProperty?.private_location?.exact_longitude != null
      ? String(initialProperty.private_location.exact_longitude)
      : initialProperty?.public_longitude != null
        ? String(initialProperty.public_longitude)
        : ""
  );
  const [locationPrecision, setLocationPrecision] = useState<LocationPrecision>(
    initialProperty?.location_precision ?? "approximate"
  );

  // Características
  const [totalArea, setTotalArea] = useState(
    initialProperty?.total_area != null
      ? String(initialProperty.total_area)
      : ""
  );
  const [builtArea, setBuiltArea] = useState(
    initialProperty?.built_area != null
      ? String(initialProperty.built_area)
      : ""
  );
  const [bedrooms, setBedrooms] = useState(initialProperty?.bedrooms ?? 0);
  const [suites, setSuites] = useState(initialProperty?.suites ?? 0);
  const [bathrooms, setBathrooms] = useState(initialProperty?.bathrooms ?? 0);
  const [parkingSpaces, setParkingSpaces] = useState(
    initialProperty?.parking_spaces ?? 0
  );
  const [livingRooms, setLivingRooms] = useState(
    initialProperty?.living_rooms ?? 0
  );

  const [hasPool, setHasPool] = useState(initialProperty?.has_pool ?? false);
  const [hasBarbecue, setHasBarbecue] = useState(
    initialProperty?.has_barbecue ?? false
  );
  const [hasGourmetBalcony, setHasGourmetBalcony] = useState(
    initialProperty?.has_gourmet_balcony ?? false
  );
  const [hasAirConditioning, setHasAirConditioning] = useState(
    initialProperty?.has_air_conditioning ?? false
  );
  const [isFurnished, setIsFurnished] = useState(
    initialProperty?.is_furnished ?? false
  );

  const [extraFeatures, setExtraFeatures] = useState<string[]>(
    initialProperty?.extra_features ?? []
  );
  const [newFeatureInput, setNewFeatureInput] = useState("");

  const [description, setDescription] = useState(
    initialProperty?.description ?? ""
  );
  const [seoTitle, setSeoTitle] = useState(initialProperty?.seo_title ?? "");
  const [seoDescription, setSeoDescription] = useState(
    initialProperty?.seo_description ?? ""
  );

  // Imagens
  const [images, setImages] = useState<PropertyImageWithUrl[]>(
    initialProperty?.images ?? []
  );
  const [queuedImages, setQueuedImages] = useState<QueuedImageItem[]>([]);

  // UI state
  const [savingMode, setSavingMode] = useState<
    "draft" | "publish" | "unpublish" | "delete" | null
  >(null);
  const [cepLoading, setCepLoading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleLookupCep() {
    const cleanCep = cep.replace(/\D/g, "");
    if (cleanCep.length !== 8) {
      setFeedback({
        type: "error",
        text: "Informe um CEP com 8 dígitos para buscar o endereço.",
      });
      return;
    }
    setCepLoading(true);
    try {
      const res = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
      const data = await res.json();
      if (data.erro) {
        setFeedback({ type: "error", text: "CEP não encontrado." });
      } else {
        if (data.logradouro) setStreet(data.logradouro);
        if (data.bairro) setNeighborhood(data.bairro);
        if (data.localidade) setCity(data.localidade);
        if (data.uf) setStateUf(data.uf);
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Não foi possível consultar o CEP no momento.",
      });
    } finally {
      setCepLoading(false);
    }
  }

  function handleAddExtraFeature() {
    const val = newFeatureInput.trim();
    if (!val) return;
    if (!extraFeatures.includes(val)) {
      setExtraFeatures((prev) => [...prev, val]);
    }
    setNewFeatureInput("");
  }

  async function handleSubmit(publishChoice: boolean) {
    setFeedback(null);
    setSavingMode(publishChoice ? "publish" : isEditing ? "unpublish" : "draft");

    const payload = {
      title,
      code,
      slug,
      property_type: propertyType,
      purpose,
      status,
      published: publishChoice,
      featured,
      price,
      condo_fee: condoFee || null,
      iptu: iptu || null,
      cep: cep || null,
      street: street || null,
      street_number: streetNumber || null,
      neighborhood,
      city,
      state: stateUf,
      location_precision: locationPrecision,
      latitude: latitude || null,
      longitude: longitude || null,
      total_area: totalArea || null,
      built_area: builtArea || null,
      bedrooms,
      suites,
      bathrooms,
      parking_spaces: parkingSpaces,
      living_rooms: livingRooms,
      has_pool: hasPool,
      has_barbecue: hasBarbecue,
      has_gourmet_balcony: hasGourmetBalcony,
      has_air_conditioning: hasAirConditioning,
      is_furnished: isFurnished,
      extra_features: extraFeatures,
      description,
      seo_title: seoTitle || null,
      seo_description: seoDescription || null,
    };

    try {
      const endpoint = isEditing
        ? `/api/admin/properties/${initialProperty!.id}`
        : "/api/admin/properties";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Erro ao salvar imóvel.");
      }

      const savedId: string = json.property.id;

      // Se estava criando um imóvel novo e há imagens na fila, envia agora
      if (!isEditing && queuedImages.length > 0) {
        const uploadedList: PropertyImageWithUrl[] = [];
        for (const item of queuedImages) {
          const uploaded = await uploadImageWithProgress(
            savedId,
            item.file,
            title || item.file.name,
            () => {}
          );
          uploadedList.push(uploaded);
        }

        const primaryQueueIndex = queuedImages.findIndex((q) => q.isPrimary);
        const primaryUploaded =
          primaryQueueIndex >= 0
            ? uploadedList[primaryQueueIndex]
            : uploadedList[0];

        if (uploadedList.length > 0) {
          await fetch(`/api/admin/properties/${savedId}/images`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderedIds: uploadedList.map((u) => u.id),
              primaryId: primaryUploaded?.id,
            }),
          });
        }
      }

      setFeedback({
        type: "success",
        text: publishChoice
          ? "Imóvel salvo e publicado no catálogo."
          : "Imóvel salvo como rascunho privado.",
      });

      if (!isEditing) {
        router.push(`/admin/imoveis/${savedId}/editar?saved=1`);
      } else {
        setCode(json.property.code);
        setSlug(json.property.slug);
        router.refresh();
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Erro ao salvar imóvel.",
      });
    } finally {
      setSavingMode(null);
    }
  }

  async function handleDeleteProperty() {
    if (!initialProperty) return;
    if (
      !window.confirm(
        "Deseja excluir este imóvel e todas as suas fotografias permanentemente?"
      )
    ) {
      return;
    }

    setSavingMode("delete");
    try {
      const res = await fetch(`/api/admin/properties/${initialProperty.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || "Erro ao excluir imóvel.");
      }
      router.push("/admin/imoveis");
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Erro ao excluir imóvel.",
      });
      setSavingMode(null);
    }
  }

  const coverUrl =
    images.find((i) => i.is_primary)?.url ||
    images[0]?.url ||
    queuedImages.find((q) => q.isPrimary)?.previewUrl ||
    queuedImages[0]?.previewUrl;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          href="/admin/imoveis"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#4A6B8A] hover:text-[#1E3A5F]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar à listagem</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-[#E2DBD0] bg-white text-sm text-[#23262B] hover:bg-[#FAF8F4]"
          >
            <Eye className="w-4 h-4" />
            <span>Pré-visualizar</span>
          </button>

          {isEditing &&
            initialProperty?.published &&
            initialProperty.status === "disponivel" && (
              <Link
                href={`/imovel/${slug || initialProperty.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-[#4A6B8A] text-sm text-[#4A6B8A] hover:bg-[#4A6B8A] hover:text-white transition-colors"
              >
                <span>Abrir página pública</span>
              </Link>
            )}
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={`flex items-start gap-2.5 p-4 rounded border text-sm ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-red-50 border-red-200 text-red-900"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* 1. Informações Gerais */}
      <section className="bg-white border border-[#E2DBD0] rounded p-6 space-y-5">
        <h2 className="font-serif text-2xl text-[#1E3A5F]">
          1. Informações Gerais
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs uppercase tracking-[0.12em] text-[#64635E] mb-1.5">
              Título do anúncio *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex.: Residência Contemporânea no Jardim Bongiovani"
              className="w-full px-3.5 py-2.5 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#64635E] mb-1.5">
              Código (opcional — automático se vazio)
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Ex.: EH-1001"
              className="w-full px-3.5 py-2.5 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm font-mono focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#64635E] mb-1.5">
              Tipo de imóvel *
            </label>
            <select
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value as PropertyType)}
              className="w-full px-3.5 py-2.5 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm focus:outline-none focus:border-[#1E3A5F]"
            >
              {Object.entries(PROPERTY_TYPE_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#64635E] mb-1.5">
              Finalidade *
            </label>
            <select
              value={purpose}
              onChange={(e) => setPurpose(e.target.value as PropertyPurpose)}
              className="w-full px-3.5 py-2.5 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm focus:outline-none focus:border-[#1E3A5F]"
            >
              <option value="venda">Venda</option>
              <option value="locacao">Locação</option>
            </select>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#64635E] mb-1.5">
              Status *
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as PropertyStatus)}
              className="w-full px-3.5 py-2.5 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm focus:outline-none focus:border-[#1E3A5F]"
            >
              <option value="disponivel">Disponível</option>
              <option value="reservado">Reservado</option>
              <option value="vendido">Vendido</option>
              <option value="alugado">Alugado</option>
            </select>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#64635E] mb-1.5">
              Preço (R$) *
            </label>
            <input
              type="number"
              min="1"
              step="0.01"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="1500000"
              className="w-full px-3.5 py-2.5 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#64635E] mb-1.5">
              Condomínio (R$ — opcional)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={condoFee}
              onChange={(e) => setCondoFee(e.target.value)}
              placeholder="1200"
              className="w-full px-3.5 py-2.5 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#64635E] mb-1.5">
              IPTU (R$ — opcional)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={iptu}
              onChange={(e) => setIptu(e.target.value)}
              placeholder="450"
              className="w-full px-3.5 py-2.5 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2.5 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="w-4 h-4 accent-[#1E3A5F]"
          />
          <span className="text-sm text-[#23262B]">
            Marcar como <strong>Imóvel em Destaque</strong> na página inicial
          </span>
        </label>

        <div>
          <label className="block text-xs uppercase tracking-[0.12em] text-[#64635E] mb-1.5">
            Descrição completa
          </label>
          <textarea
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descreva arquitetura, acabamentos, iluminação natural, entorno e diferenciais do imóvel..."
            className="w-full px-3.5 py-2.5 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm leading-relaxed focus:outline-none focus:border-[#1E3A5F]"
          />
        </div>
      </section>

      {/* 2. Localização */}
      <section className="bg-white border border-[#E2DBD0] rounded p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl text-[#1E3A5F]">
              2. Localização e Privacidade
            </h2>
            <p className="text-xs text-[#64635E]">
              Rua, número e CEP ficam armazenados apenas na área privada. No
              mapa público, escolha entre posição exata ou aproximada.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#64635E] mb-1.5">
              CEP (privado)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={cep}
                onChange={(e) => setCep(e.target.value)}
                placeholder="19000-000"
                className="w-full px-3.5 py-2.5 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm focus:outline-none focus:border-[#1E3A5F]"
              />
              <button
                type="button"
                disabled={cepLoading}
                onClick={handleLookupCep}
                className="px-3 py-2 rounded border border-[#E2DBD0] text-xs text-[#1E3A5F] hover:bg-[#FAF8F4] shrink-0"
              >
                {cepLoading ? "..." : "Buscar"}
              </button>
            </div>
          </div>

          <div className="lg:col-span-2">
            <label className="block text-xs uppercase tracking-[0.12em] text-[#64635E] mb-1.5">
              Rua / Logradouro (privado)
            </label>
            <input
              type="text"
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#64635E] mb-1.5">
              Número (privado)
            </label>
            <input
              type="text"
              value={streetNumber}
              onChange={(e) => setStreetNumber(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#64635E] mb-1.5">
              Bairro *
            </label>
            <input
              type="text"
              required
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
              placeholder="Ex.: Parque do Povo"
              className="w-full px-3.5 py-2.5 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#64635E] mb-1.5">
              Cidade *
            </label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#64635E] mb-1.5">
              Estado *
            </label>
            <input
              type="text"
              required
              maxLength={2}
              value={stateUf}
              onChange={(e) => setStateUf(e.target.value.toUpperCase())}
              className="w-full px-3.5 py-2.5 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#64635E] mb-1.5">
              Exibição no mapa público
            </label>
            <select
              value={locationPrecision}
              onChange={(e) =>
                setLocationPrecision(e.target.value as LocationPrecision)
              }
              className="w-full px-3.5 py-2.5 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm focus:outline-none focus:border-[#1E3A5F]"
            >
              <option value="approximate">Localização aproximada (privacidade)</option>
              <option value="exact">Localização exata</option>
            </select>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#64635E] mb-1.5">
              Latitude (ex.: -22.1256)
            </label>
            <input
              type="number"
              step="any"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              placeholder="-22.1256"
              className="w-full px-3.5 py-2.5 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#64635E] mb-1.5">
              Longitude (ex.: -51.3889)
            </label>
            <input
              type="number"
              step="any"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              placeholder="-51.3889"
              className="w-full px-3.5 py-2.5 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>

          <div className="md:col-span-2 flex items-end">
            <p className="text-xs text-[#64635E] flex items-center gap-1.5 pb-2.5">
              <MapPin className="w-4 h-4 text-[#4A6B8A] shrink-0" />
              <span>
                Quando &ldquo;Localização aproximada&rdquo; estiver ativa, o
                servidor aplica deslocamento seguro antes de expor ao visitante.
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* 3. Características */}
      <section className="bg-white border border-[#E2DBD0] rounded p-6 space-y-5">
        <h2 className="font-serif text-2xl text-[#1E3A5F]">
          3. Características e Diferenciais
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-[0.1em] text-[#64635E] mb-1.5">
              Área total (m²)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={totalArea}
              onChange={(e) => setTotalArea(e.target.value)}
              className="w-full px-3 py-2 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.1em] text-[#64635E] mb-1.5">
              Área construída (m²)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={builtArea}
              onChange={(e) => setBuiltArea(e.target.value)}
              className="w-full px-3 py-2 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.1em] text-[#64635E] mb-1.5">
              Quartos
            </label>
            <input
              type="number"
              min="0"
              value={bedrooms}
              onChange={(e) => setBedrooms(Number(e.target.value))}
              className="w-full px-3 py-2 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.1em] text-[#64635E] mb-1.5">
              Suítes
            </label>
            <input
              type="number"
              min="0"
              value={suites}
              onChange={(e) => setSuites(Number(e.target.value))}
              className="w-full px-3 py-2 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.1em] text-[#64635E] mb-1.5">
              Banheiros
            </label>
            <input
              type="number"
              min="0"
              value={bathrooms}
              onChange={(e) => setBathrooms(Number(e.target.value))}
              className="w-full px-3 py-2 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.1em] text-[#64635E] mb-1.5">
              Vagas
            </label>
            <input
              type="number"
              min="0"
              value={parkingSpaces}
              onChange={(e) => setParkingSpaces(Number(e.target.value))}
              className="w-full px-3 py-2 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.1em] text-[#64635E] mb-1.5">
              Salas
            </label>
            <input
              type="number"
              min="0"
              value={livingRooms}
              onChange={(e) => setLivingRooms(Number(e.target.value))}
              className="w-full px-3 py-2 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-2">
          {[
            { label: "Piscina", value: hasPool, setter: setHasPool },
            { label: "Churrasqueira", value: hasBarbecue, setter: setHasBarbecue },
            {
              label: "Varanda gourmet",
              value: hasGourmetBalcony,
              setter: setHasGourmetBalcony,
            },
            {
              label: "Ar-condicionado",
              value: hasAirConditioning,
              setter: setHasAirConditioning,
            },
            { label: "Mobiliado", value: isFurnished, setter: setIsFurnished },
          ].map((item) => (
            <label
              key={item.label}
              className="flex items-center gap-2 p-3 rounded border border-[#E2DBD0] bg-[#FAF8F4] cursor-pointer text-sm"
            >
              <input
                type="checkbox"
                checked={item.value}
                onChange={(e) => item.setter(e.target.checked)}
                className="w-4 h-4 accent-[#1E3A5F]"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>

        <div>
          <label className="block text-xs uppercase tracking-[0.12em] text-[#64635E] mb-1.5">
            Outros diferenciais
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={newFeatureInput}
              onChange={(e) => setNewFeatureInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddExtraFeature();
                }
              }}
              placeholder="Ex.: Energia fotovoltaica, Pé-direito duplo, Automação..."
              className="flex-1 px-3.5 py-2 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm"
            />
            <button
              type="button"
              onClick={handleAddExtraFeature}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-[#1E3A5F] text-sm text-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-white"
            >
              <Plus className="w-4 h-4" />
              <span>Adicionar</span>
            </button>
          </div>
          {extraFeatures.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {extraFeatures.map((feat) => (
                <span
                  key={feat}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#F5F2EB] border border-[#E2DBD0] text-xs text-[#23262B]"
                >
                  {feat}
                  <button
                    type="button"
                    onClick={() =>
                      setExtraFeatures((prev) => prev.filter((f) => f !== feat))
                    }
                    aria-label={`Remover ${feat}`}
                    className="text-[#64635E] hover:text-red-700"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Fotografias */}
      <section className="bg-white border border-[#E2DBD0] rounded p-6">
        <h2 className="font-serif text-2xl text-[#1E3A5F] mb-4">
          4. Fotografias
        </h2>
        <PropertyImageManager
          propertyId={initialProperty?.id}
          propertyTitle={title}
          images={images}
          onImagesChange={setImages}
          queuedImages={queuedImages}
          onQueuedImagesChange={setQueuedImages}
        />
      </section>

      {/* 5. SEO Técnico */}
      <section className="bg-white border border-[#E2DBD0] rounded p-6 space-y-4">
        <h2 className="font-serif text-2xl text-[#1E3A5F]">
          5. SEO e URL Amigável
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#64635E] mb-1.5">
              Slug da URL (gerado automaticamente se vazio)
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="casa-alto-padrao-parque-do-povo"
              className="w-full px-3.5 py-2.5 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.12em] text-[#64635E] mb-1.5">
              Meta Title (opcional)
            </label>
            <input
              type="text"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              placeholder="Título otimizado para Google"
              className="w-full px-3.5 py-2.5 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs uppercase tracking-[0.12em] text-[#64635E] mb-1.5">
              Meta Description (opcional)
            </label>
            <textarea
              rows={2}
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              placeholder="Resumo atrativo para resultados de busca e compartilhamento em WhatsApp/Instagram."
              className="w-full px-3.5 py-2.5 rounded border border-[#E2DBD0] bg-[#FAF8F4] text-sm"
            />
          </div>
        </div>
      </section>

      {/* Ações Finais */}
      <div className="sticky bottom-4 z-20 bg-white/95 backdrop-blur border border-[#E2DBD0] rounded p-4 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          {isEditing && (
            <button
              type="button"
              disabled={savingMode !== null}
              onClick={handleDeleteProperty}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-red-200 text-sm text-red-700 hover:bg-red-50 disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
              <span>Excluir imóvel</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={savingMode !== null}
            onClick={() => handleSubmit(false)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded border border-[#1E3A5F] text-sm font-medium text-[#1E3A5F] hover:bg-[#FAF8F4] disabled:opacity-60"
          >
            {savingMode === "draft" || savingMode === "unpublish" ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>
              {isEditing && initialProperty?.published
                ? "Despublicar (salvar rascunho)"
                : "Salvar como rascunho"}
            </span>
          </button>

          <button
            type="button"
            disabled={savingMode !== null}
            onClick={() => handleSubmit(true)}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded bg-[#1E3A5F] text-white text-sm font-medium hover:bg-[#152842] disabled:opacity-60"
          >
            {savingMode === "publish" && (
              <Loader2 className="w-4 h-4 animate-spin" />
            )}
            <span>
              {isEditing && initialProperty?.published
                ? "Salvar alterações publicadas"
                : "Publicar imóvel"}
            </span>
          </button>
        </div>
      </div>

      <PropertyPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        data={{
          title,
          code,
          property_type: propertyType,
          purpose,
          price,
          condo_fee: condoFee,
          iptu,
          neighborhood,
          city,
          state: stateUf,
          total_area: totalArea,
          built_area: builtArea,
          bedrooms,
          suites,
          bathrooms,
          parking_spaces: parkingSpaces,
          description,
          coverUrl,
        }}
      />
    </div>
  );
}
