"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useMemo } from "react";
import axios from "axios";
import {
  Phone,
  MapPin,
  Music,
  Video as VideoIcon,
  Loader2,
  MessageSquare,
  Mic,
  Send,
  X,
  ArrowLeft,
  Maximize2,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";

const MapComponent = dynamic(() => import("@/components/MapComponent"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-gray-100 animate-pulse rounded-3xl" />
  ),
});

function buildMediaUrl(rawPath: string | undefined | null, baseEndpoint: string): string | null {
  if (!rawPath) return null;
  const s = String(rawPath).trim();
  if (!s) return null;
  if (/^https?:\/\//i.test(s)) return s;

  let cleanPath = s.replace(/\\/g, "/");
  cleanPath = cleanPath.replace(/\/?api\/v1\/files/gi, "");
  cleanPath = cleanPath.replace(/^\/+/, "");
  if (!cleanPath) return null;

  return `${baseEndpoint.replace(/\/$/, "")}/v1/files/${cleanPath}`;
}

export default function BusinessDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === "ar";

  const [business, setBusiness] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);
  const [message, setMessage] = useState("");

  const baseEndpoint =
    process.env.NEXT_PUBLIC_API_ENDPOINT || "http://localhost:3000";

  useEffect(() => {
    if (!id) return;

    const fetchBusinessData = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`${baseEndpoint}/v1/businesses/${id}`);
        setBusiness(response.data);
      } catch (error: any) {
        if (error.response) {
          console.error("Server responded with:", error.response.status);
          if (error.response.status === 401 || error.response.status === 403) {
            console.error("Access denied by backend guards");
          }
        } else if (error.request) {
          console.error("No response received from server");
        }
        setBusiness(null);
      } finally {
        setLoading(false);
      }
    };

    fetchBusinessData();
  }, [id, baseEndpoint]);

  const langSuffix =
    i18n.language.charAt(0).toUpperCase() + i18n.language.slice(1);

  const title = business?.[`name${langSuffix}`] || business?.nameFr || "Business";
  const desc =
    business?.[`descr${langSuffix}`] || business?.descrFr || "No description";
  const serviceName =
    business?.service?.[`nameServ${langSuffix}`] ||
    business?.service?.nameServFr ||
    business?.service?.[`name${langSuffix}`] ||
    business?.service?.nameFr ||
    "Service";

  const addressLine =
    business?.contact?.address?.[`lineAddress${langSuffix}`] ||
    business?.contact?.address?.lineAddressFr ||
    "Address not provided";

  const phoneNumber =
    business?.contact?.phoneCell ||
    business?.contact?.phoneGround ||
    business?.tel ||
    "";
  const cleanPhone = String(phoneNumber).replace(/[^0-9]/g, "");

  const img = useMemo(() => {
    const flyerUrl = business?.flyer?.url || business?.flyer?.path;
    return (
      buildMediaUrl(flyerUrl, baseEndpoint) ||
      "https://images.unsplash.com/photo-1560179707-f14e90ef3623?q=80&w=800"
    );
  }, [business, baseEndpoint]);

  const audioUrl = useMemo(() => {
    const currentAudio =
      i18n.language === "ar"
        ? business?.audioAr
        : i18n.language === "fr"
          ? business?.audioFr
          : business?.audioEn;

    const url = buildMediaUrl(currentAudio?.path || currentAudio?.url, baseEndpoint);
    if (url) {
      console.log("Final Cleaned Audio Path:", url);
    }
    return url;
  }, [business, i18n.language, baseEndpoint]);

  const videoUrl = useMemo(() => {
    const currentVideo =
      business?.[`video${langSuffix}`] ||
      business?.video ||
      business?.videoFr ||
      business?.videoEn;

    const raw =
      typeof currentVideo === "string"
        ? currentVideo
        : currentVideo?.url ||
          currentVideo?.path ||
          currentVideo?.filePath ||
          currentVideo?.filename ||
          currentVideo?.name ||
          (typeof currentVideo?.file === "string"
            ? currentVideo.file
            : currentVideo?.file?.path || currentVideo?.file?.url) ||
          null;

    return buildMediaUrl(raw, baseEndpoint);
  }, [business, langSuffix, baseEndpoint]);

  const mapCenter: [number, number] = [
    business?.localisation?.latitude || 33.57,
    business?.localisation?.longitude || -7.58,
  ];

  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-gray-50/50">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen pt-32 px-4 text-center space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">
          {t("details_ads.profile_not_found")}
        </h2>
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition"
        >
          <ArrowLeft size={18} />
          Back
        </button>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-gray-50/50 pb-20 text-gray-900"
      dir={isRtl ? "rtl" : "ltr"}
    >
      {/* Top Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-40 bg-white/85 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 font-bold text-sm text-gray-700 hover:text-indigo-600 transition"
          >
            <ArrowLeft size={20} className={isRtl ? "rotate-180" : ""} />
            <span>{t("details_ads.back_to_search")}</span>
          </button>
          <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
            {serviceName}
          </span>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Image + Map */}
          <div className="lg:col-span-5 space-y-6">
            {/* Image */}
            <section
              aria-label="Business image"
              className="bg-white p-2.5 rounded-4xl shadow-sm border border-gray-100"
            >
              <div className="h-72 sm:h-96 w-full rounded-[1.6rem] overflow-hidden">
                <img
                  src={img}
                  alt={title}
                  className="w-full h-full object-cover"
                />
              </div>
            </section>

            {/* Map */}
            <section
              aria-label="Business location map"
              className="bg-white p-3 rounded-4xl shadow-sm border border-gray-100 space-y-3"
            >
              <div className="flex items-center justify-between px-2 pt-1">
                <div className="flex items-center gap-2 text-sm font-bold text-gray-800">
                  <MapPin size={18} className="text-indigo-600 shrink-0" />
                  <span className="line-clamp-1">{addressLine}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMapModalOpen(true)}
                  className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition shrink-0"
                  title="Expand map"
                >
                  <Maximize2 size={16} />
                </button>
              </div>
              <div
                onClick={() => setIsMapModalOpen(true)}
                className="cursor-pointer rounded-3xl h-56 sm:h-64 w-full overflow-hidden border border-gray-100"
              >
                <MapComponent center={mapCenter} />
              </div>
            </section>
          </div>

          {/* Right Column: Title, Description, Audio, Video, Contact Provider */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white p-6 sm:p-8 rounded-4xl shadow-sm border border-gray-100 space-y-6">
              {/* Title & Description */}
              <header className="space-y-3">
                <span className="inline-block text-indigo-600 font-bold text-xs uppercase tracking-[0.2em]">
                  {serviceName}
                </span>
                <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-gray-900">
                  {title}
                </h1>
                <p className="text-sm sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">
                  {desc}
                </p>
              </header>

              {/* Audio */}
              {audioUrl && (
                <section
                  aria-label="Audio introduction"
                  className="bg-gray-50/80 p-4 sm:p-5 rounded-3xl border border-gray-100 space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-indigo-100 text-indigo-600 rounded-2xl shrink-0">
                      <Music size={20} />
                    </div>
                    <div>
                      <h2 className="font-bold text-sm sm:text-base text-gray-900">
                        Audio Introduction
                      </h2>
                      <p className="text-xs text-gray-500">
                        Tap play to listen
                      </p>
                    </div>
                  </div>
                  <audio
                    controls
                    preload="metadata"
                    key={audioUrl}
                    className="w-full h-10 accent-indigo-600"
                  >
                    <source src={audioUrl} type="audio/mpeg" />
                    <source src={audioUrl} type="audio/mp3" />
                    Your browser does not support the audio element.
                  </audio>
                </section>
              )}

              {/* Video */}
              <section
                aria-label="Business video"
                className="bg-gray-50/80 p-4 sm:p-5 rounded-3xl border border-gray-100 space-y-3"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-indigo-100 text-indigo-600 rounded-2xl shrink-0">
                    <VideoIcon size={20} />
                  </div>
                  <div>
                    <h2 className="font-bold text-sm sm:text-base text-gray-900">
                      {t("details_ads.video") || "Video Introduction (optional)"}
                    </h2>
                    <p className="text-xs text-gray-500">
                      {t("details_ads.video_hint") || "Watch full overview"}
                    </p>
                  </div>
                </div>
                {videoUrl ? (
                  <div className="w-full aspect-video rounded-2xl overflow-hidden bg-black">
                    <video
                      key={videoUrl}
                      controls
                      preload="metadata"
                      poster={img}
                      className="w-full h-full object-contain"
                    >
                      <source src={videoUrl} />
                      Your browser does not support the video tag.
                    </video>
                  </div>
                ) : (
                  <p className="text-xs text-gray-500">
                    {t("details_ads.no_video") || "No video introduction"}
                  </p>
                )}
              </section>

              {/* Contact Provider */}
              <section
                aria-label="Contact provider"
                className="pt-2 border-t border-gray-100 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-base sm:text-lg font-extrabold text-gray-900">
                    {t("details_ads.contact_provider")}
                  </h2>
                  {phoneNumber && (
                    <span className="text-xs sm:text-sm font-semibold text-gray-500" dir="ltr">
                      {phoneNumber}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <button
                    type="button"
                    disabled={!phoneNumber}
                    onClick={() => {
                      if (phoneNumber) {
                        window.location.href = `tel:${phoneNumber}`;
                      }
                    }}
                    className="flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 disabled:opacity-40 text-white py-3.5 sm:py-4 px-5 rounded-2xl font-bold text-sm sm:text-base transition"
                  >
                    <Phone size={18} />
                    <span>Call</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-900 border-2 border-gray-200 py-3.5 sm:py-4 px-5 rounded-2xl font-bold text-sm sm:text-base transition"
                  >
                    <MessageSquare size={18} />
                    <span>Message</span>
                  </button>

                  <button
                    type="button"
                    disabled={!cleanPhone}
                    onClick={() => setIsWhatsAppModalOpen(true)}
                    className="sm:col-span-2 flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20bd5a] disabled:opacity-40 text-white py-3.5 sm:py-4 px-5 rounded-2xl font-bold text-sm sm:text-base transition"
                  >
                    <span>WhatsApp</span>
                  </button>
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>

      {/* --- MODALS --- */}
      {isMapModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-md">
          <div className="bg-white w-full max-w-5xl h-[80vh] rounded-4xl sm:rounded-[3rem] overflow-hidden flex flex-col shadow-2xl">
            <div className="p-4 sm:p-6 flex justify-between items-center border-b">
              <div className="min-w-0 pr-4">
                <h3 className="font-bold text-base sm:text-lg truncate">
                  {title}
                </h3>
                <p className="text-xs text-gray-500 truncate">{addressLine}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsMapModalOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition shrink-0"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 w-full h-full">
              <MapComponent center={mapCenter} />
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-4xl sm:rounded-[2.5rem] shadow-2xl overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-100 text-indigo-600 rounded-xl">
                  <MessageSquare size={20} />
                </div>
                <h3 className="font-bold text-base sm:text-lg">
                  {t("details_ads.contact_provider")}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-white rounded-full transition"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-5 sm:p-6 space-y-5">
              <div className="text-center p-6 sm:p-8 border-2 border-dashed border-gray-200 rounded-3xl bg-gray-50/40">
                <button
                  type="button"
                  onClick={() => alert("Audio recording feature coming soon!")}
                  className="mx-auto w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center bg-red-50 text-red-500 rounded-full hover:bg-red-100 transition mb-3"
                >
                  <Mic size={26} />
                </button>
                <p className="text-sm font-semibold text-gray-700">
                  Tap to record audio
                </p>
              </div>
              <div className="relative">
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type your message..."
                  className="w-full p-4 pr-14 rounded-2xl border-2 border-gray-100 focus:border-indigo-500 outline-none text-sm resize-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!message.trim()) return;
                    alert("Sent!");
                    setMessage("");
                    setIsModalOpen(false);
                  }}
                  className="absolute bottom-3 right-3 p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isWhatsAppModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm rounded-4xl p-6 sm:p-8 text-center space-y-5 shadow-2xl">
            <h3 className="text-xl font-black text-gray-900">
              Start WhatsApp Chat?
            </h3>
            <p className="text-sm text-gray-500">
              Open WhatsApp to message <span className="font-semibold text-gray-800">{title}</span>.
            </p>
            <button
              type="button"
              onClick={() => {
                window.open(
                  `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                    `Hello, I found ${title} on your platform.`
                  )}`,
                  "_blank",
                  "noopener,noreferrer"
                );
                setIsWhatsAppModalOpen(false);
              }}
              className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-white py-3.5 rounded-2xl font-bold transition"
            >
              Continue to Chat
            </button>
            <button
              type="button"
              onClick={() => setIsWhatsAppModalOpen(false)}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 py-3.5 rounded-2xl font-bold transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}