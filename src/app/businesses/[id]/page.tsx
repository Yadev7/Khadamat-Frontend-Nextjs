"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import axios from "axios";
import {
  Loader2,
  MessageSquare,
  Mic,
  Send,
  X,
  ArrowLeft,
  Mail,
  Phone,
  Square,
  Trash2,
  Play,
  MapPin,
  Volume2,
  Video,
  ExternalLink,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";
import Swal from "sweetalert2";
import RatingReportForm from "@/components/RatingReportForm";

const MapComponent = dynamic(() => import("@/components/MapComponent"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-gray-100 animate-pulse rounded-2xl" />
  ),
});

function getApiBaseEndpoint(): string {
  return (process.env.NEXT_PUBLIC_API_ENDPOINT || "http://localhost:3001/api")
    .replace(/\/$/, "")
    .replace(/\/v1$/, "");
}

function resolveFileUrl(baseEndpoint: string, rawPath?: string | null): string | null {
  if (!rawPath) return null;
  const s = String(rawPath).trim();
  if (!s) return null;
  if (/^https?:\/\//i.test(s)) return s;
  const normalized = s.replace(/\\/g, "/");
  const withoutApiPrefix = normalized.replace(/\/?api\/v1\/files/gi, "");
  const cleanFile = withoutApiPrefix.replace(/^\/+/, "");
  if (!cleanFile) return null;
  return `${baseEndpoint}/v1/files/${cleanFile}`;
}

export default function PublicBusinessDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { t, i18n } = useTranslation();

  // Locale normalization: handles "fr-MA", "ar-MA", "en_US", empty values, etc.
  const baseLang = useMemo(() => {
    const raw = (i18n.language || "fr").split(/[-_]/)[0]?.toLowerCase();
    return raw || "fr";
  }, [i18n.language]);

  const langSuffix = useMemo(
    () => baseLang.charAt(0).toUpperCase() + baseLang.slice(1),
    [baseLang]
  );
  const isRtl = baseLang === "ar";
  const baseEndpoint = useMemo(() => getApiBaseEndpoint(), []);

  const [business, setBusiness] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);

  // Inquiry multilingual fields -> mapped directly to DB columns
  const [titleAr, setTitleAr] = useState("");
  const [titleFr, setTitleFr] = useState("");
  const [textAr, setTextAr] = useState("");
  const [textFr, setTextFr] = useState("");
  const [textEn, setTextEn] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [senderPhone, setSenderPhone] = useState("");
  const [sending, setSending] = useState(false);

  // Audio recording states
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [audioFilePath, setAudioFilePath] = useState<string | null>(null);
  const [isUploadingAudio, setIsUploadingAudio] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  // Upload race-condition guards
  const uploadSeqRef = useRef(0);
  const uploadAbortRef = useRef<AbortController | null>(null);
  const unmountedRef = useRef(false);

  useEffect(() => {
    previewUrlRef.current = audioPreviewUrl;
  }, [audioPreviewUrl]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
      .toString()
      .padStart(2, "0");
    const sec = (s % 60).toString().padStart(2, "0");
    return `${m}:${sec}`;
  };

  const cleanupRecording = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore already-stopped recorder errors
      }
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
  }, []);

  const cancelInFlightUpload = useCallback(() => {
    uploadSeqRef.current += 1;
    if (uploadAbortRef.current) {
      uploadAbortRef.current.abort();
      uploadAbortRef.current = null;
    }
    if (!unmountedRef.current) {
      setIsUploadingAudio(false);
    }
  }, []);

  const removeAudio = useCallback(() => {
    cancelInFlightUpload();
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    setAudioPreviewUrl(null);
    setAudioBlob(null);
    setAudioFilePath(null);
    setRecordingTime(0);
  }, [cancelInFlightUpload]);

  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      cleanupRecording();
      cancelInFlightUpload();
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, [cleanupRecording, cancelInFlightUpload]);

  const uploadAudioBlob = async (blob: Blob) => {
    cancelInFlightUpload();

    const requestId = ++uploadSeqRef.current;
    const controller = new AbortController();
    uploadAbortRef.current = controller;

    try {
      setIsUploadingAudio(true);
      const formData = new FormData();
      const ext = blob.type.includes("mp4")
        ? "mp4"
        : blob.type.includes("ogg")
          ? "ogg"
          : "webm";
      const file = new File([blob], `voice-${Date.now()}.${ext}`, {
        type: blob.type || "audio/webm",
      });
      formData.append("file", file);

      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("accessToken") || localStorage.getItem("token")
          : null;
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await axios.post(`${baseEndpoint}/v1/files/upload`, formData, {
        headers,
        signal: controller.signal,
      });

      // Ignore stale or superseded upload responses
      if (unmountedRef.current || requestId !== uploadSeqRef.current) {
        return;
      }

      const fileObj =
        (res.data as any)?.file || (res.data as any)?.data?.file || res.data;
      const path = fileObj?.path || fileObj?.file?.path || null;

      if (path) {
        setAudioFilePath(path);
      } else if (fileObj?.id) {
        setAudioFilePath(String(fileObj.id));
      } else {
        console.warn("Upload response without path:", res.data);
        setAudioFilePath(null);
      }
    } catch (err: any) {
      if (axios.isCancel(err) || err?.name === "CanceledError") {
        return;
      }
      if (unmountedRef.current || requestId !== uploadSeqRef.current) {
        return;
      }
      console.error("❌ Upload audio error:", err);
      Swal.fire(
        t("details_ads.message_error") || "Upload failed",
        err?.response?.data?.message || err?.message,
        "error"
      );
      setAudioFilePath(null);
    } finally {
      if (!unmountedRef.current && requestId === uploadSeqRef.current) {
        uploadAbortRef.current = null;
        setIsUploadingAudio(false);
      }
    }
  };

  const startRecording = async () => {
    try {
      removeAudio();

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : "audio/mp4";

      const mr = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mr;

      mr.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      mr.onstop = async () => {
        cleanupRecording();
        if (unmountedRef.current) return;
        setIsRecording(false);
        const blob = new Blob(chunksRef.current, {
          type: mr.mimeType || "audio/webm",
        });
        if (blob.size === 0) return;
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioPreviewUrl(url);
        await uploadAudioBlob(blob);
      };

      mr.start(100);
      setIsRecording(true);
      timerRef.current = setInterval(
        () => setRecordingTime((prev) => prev + 1),
        1000
      );
    } catch (err: any) {
      cleanupRecording();
      setIsRecording(false);
      console.error("Mic permission error:", err);
      Swal.fire(
        "Microphone access denied",
        err?.message || "Please allow microphone permission and try again.",
        "error"
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  useEffect(() => {
    if (!id) return;

    let cancelled = false;
    const fetchBusinessData = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`${baseEndpoint}/v1/businesses/${id}`);
        if (!cancelled) setBusiness(response.data);
      } catch (error) {
        console.error("❌ Fetch Error:", error);
        if (!cancelled) setBusiness(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchBusinessData();
    return () => {
      cancelled = true;
    };
  }, [id, baseEndpoint]);

  const title =
    business?.[`name${langSuffix}`] || business?.nameFr || "Business";
  const desc =
    business?.[`descr${langSuffix}`] || business?.descrFr || "No description";
  const serviceName =
    business?.service?.[`nameServ${langSuffix}`] ||
    business?.service?.nameServFr ||
    business?.service?.[`name${langSuffix}`] ||
    business?.service?.nameFr ||
    "Service";

  const phoneNumber = String(
    business?.contact?.phoneCell ||
      business?.contact?.phoneGround ||
      business?.tel ||
      ""
  ).trim();
  const cleanTelPhone = phoneNumber.replace(/[^+\d]/g, "");
  const cleanWhatsAppPhone = phoneNumber.replace(/\D/g, "");

  const whatsAppHref = cleanWhatsAppPhone
    ? `https://wa.me/${cleanWhatsAppPhone}?text=${encodeURIComponent(
        `${t("details_ads.whatsapp_default_msg")}`
      )}`
    : null;

  const cityLabel =
    business?.localisation?.city ||
    business?.localisation?.ville ||
    business?.city ||
    "";

  const fallbackImg =
    "https://images.unsplash.com/photo-1560179707-f14e90ef3623?q=80&w=800";
  const flyerRaw = business?.flyer?.url || business?.flyer?.path;
  const mainImg = flyerRaw
    ? resolveFileUrl(baseEndpoint, flyerRaw) || fallbackImg
    : fallbackImg;

  const currentAudio =
    baseLang === "ar"
      ? business?.audioAr
      : baseLang === "fr"
        ? business?.audioFr
        : business?.audioEn;

  const audioUrl = resolveFileUrl(
    baseEndpoint,
    currentAudio?.path || currentAudio?.url
  );

  const currentVideo =
    baseLang === "ar"
      ? business?.videoAr
      : baseLang === "fr"
        ? business?.videoFr
        : business?.videoEn;

  const videoUrl = resolveFileUrl(
    baseEndpoint,
    currentVideo?.path || currentVideo?.url
  );

  const mapCenter: [number, number] = [
    business?.localisation?.latitude || 33.57,
    business?.localisation?.longitude || -7.58,
  ];

  const handleCallClick = () => {
    if (!cleanTelPhone) {
      Swal.fire(
        t("details_ads.no_phone") || "Phone number unavailable",
        "",
        "info"
      );
      return;
    }
    window.location.href = `tel:${cleanTelPhone}`;
  };

  const handleSendMessage = async () => {
    const hasText =
      titleAr.trim() ||
      titleFr.trim() ||
      textAr.trim() ||
      textFr.trim() ||
      textEn.trim();

    if (!hasText && !audioFilePath) {
      Swal.fire(
        t("details_ads.empty_message") ||
          "Please write a message or record audio first.",
        "",
        "warning"
      );
      return;
    }

    if (isUploadingAudio) {
      Swal.fire(
        t("details_ads.please_wait") || "Please wait",
        t("details_ads.uploading_audio") || "Audio is still uploading...",
        "info"
      );
      return;
    }

    setSending(true);
    try {
      const digitsOnlyPhone = senderPhone.replace(/\D/g, "");
      const payload: Record<string, any> = {
        business: { id: business?.id },
        emailContact: senderEmail.trim() || null,
        phoneContact: digitsOnlyPhone ? Number(digitsOnlyPhone) : null,
        audio: audioFilePath || null,
        titleAr: titleAr.trim() || null,
        titleFr: titleFr.trim() || null,
        textAr: textAr.trim() || null,
        textFr: textFr.trim() || null,
        textEn: textEn.trim() || null,
      };

      await axios.post(`${baseEndpoint}/v1/messages`, payload);

      Swal.fire({
        icon: "success",
        title: t("details_ads.message_sent") || "Message Sent!",
        text:
          t("details_ads.message_sent_desc") ||
          "Your message was delivered to the business.",
        timer: 2000,
        showConfirmButton: false,
      });

      setTitleAr("");
      setTitleFr("");
      setTextAr("");
      setTextFr("");
      setTextEn("");
      setSenderEmail("");
      setSenderPhone("");
      removeAudio();
      setIsModalOpen(false);
      setIsRecordModalOpen(false);
    } catch (error: any) {
      console.error("❌ Send Message Error:", error);
      Swal.fire(
        t("details_ads.message_error") || "Failed to send",
        error?.response?.data?.message ||
          error?.message ||
          "Something went wrong.",
        "error"
      );
    } finally {
      setSending(false);
    }
  };

  const renderAudioRecorderBox = () => (
    <div className="text-center p-5 border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50/60 space-y-3">
      {!isRecording && !audioPreviewUrl && (
        <>
          <button
            type="button"
            onClick={startRecording}
            className="mx-auto w-14 h-14 flex items-center justify-center bg-red-50 text-red-500 rounded-full hover:bg-red-100 transition-colors"
          >
            <Mic size={24} />
          </button>
          <p className="text-sm font-semibold text-gray-800">
            {t("details_ads.tab_to_record")}
          </p>
          <p className="text-xs text-gray-400">
            {t("details_ads.message_audio")}
          </p>
        </>
      )}

      {isRecording && (
        <div className="space-y-3">
          <div className="flex items-center justify-center gap-2 text-red-600 font-bold text-sm">
            <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" />
            Recording {formatTime(recordingTime)}
          </div>
          <button
            type="button"
            onClick={stopRecording}
            className="mx-auto w-12 h-12 flex items-center justify-center bg-red-500 text-white rounded-full hover:bg-red-600 shadow-sm"
          >
            <Square size={18} fill="white" />
          </button>
          <p className="text-xs text-gray-500">{t("details_ads.stop_record")}</p>
        </div>
      )}

      {!isRecording && audioPreviewUrl && (
        <div className="space-y-3">
          <div className="flex items-center justify-center gap-2 text-emerald-600 text-sm font-semibold">
            {isUploadingAudio ? (
              <>
                <Loader2 size={15} className="animate-spin" /> Uploading...
              </>
            ) : (
              <>
                <Play size={15} /> {t("details_ads.ready_send")} •{" "}
                {formatTime(recordingTime)}
              </>
            )}
          </div>
          <audio
            controls
            src={audioPreviewUrl}
            className="w-full h-10 accent-emerald-600"
          />
          <div className="flex gap-2 justify-center">
            <button
              type="button"
              onClick={removeAudio}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs font-semibold hover:bg-gray-50"
            >
              <Trash2 size={14} /> {t("details_ads.remove")}
            </button>
            <button
              type="button"
              onClick={startRecording}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-xs font-semibold hover:bg-emerald-100"
            >
              <Mic size={14} /> {t("details_ads.re_record")}
            </button>
          </div>
          {audioFilePath && !isUploadingAudio && (
            <p className="text-xs text-emerald-600 font-medium">
              {t("details_ads.audio_saved")}
            </p>
          )}
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-gray-50">
        <Loader2 className="animate-spin text-emerald-600" size={38} />
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4 text-center space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">
          {t("details_ads.profile_not_found") || "Profile not found"}
        </h2>
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border text-sm font-semibold text-gray-700 hover:bg-gray-100"
        >
          <ArrowLeft size={16} /> Back
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] pb-16" dir={isRtl ? "rtl" : "ltr"}>
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-emerald-700 transition-colors"
          >
            <ArrowLeft size={18} />
            <span>{t("details_ads.back_to_search") || "Back"}</span>
          </button>

          <span className="text-xs font-medium px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70">
            {serviceName}
          </span>
        </div>
      </header>

      {/* Main Content (Left) + Reserved Ads Rail (Right) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <main className="lg:col-span-9 space-y-8">
          {/* SECTION 1: Title, Description, Image, Audio & Video */}
          <section className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6 shadow-xs space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-emerald-700">
                  <span className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200/60">
                    {serviceName}
                  </span>
                  {cityLabel && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-gray-100 text-gray-700">
                      <MapPin size={13} className="text-gray-500" />
                      {cityLabel}
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                  {title}
                </h1>

                <p className="text-sm sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">
                  {desc}
                </p>
              </div>

              <div className="lg:col-span-5">
                <div className="h-64 sm:h-76 w-full rounded-xl overflow-hidden bg-gray-100 border border-gray-200/70">
                  <img
                    src={mainImg}
                    alt={title}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Audio & Video */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-6 border-t border-gray-100">
              {/* Audio */}
              <div className="bg-gray-50/70 rounded-xl border border-gray-200/80 p-4 space-y-3">
                <h2 className="text-base font-bold text-gray-900 inline-flex items-center gap-2">
                  <Volume2 size={17} className="text-emerald-600" />
                  <span>{t("details_ads.audio") || "Audio"}</span>
                </h2>

                {audioUrl ? (
                  <audio
                    controls
                    preload="metadata"
                    key={audioUrl}
                    src={audioUrl}
                    className="w-full h-11 accent-emerald-600"
                  />
                ) : (
                  <p className="text-xs text-gray-500">
                    {t("details_ads.no_audio") || "No audio available."}
                  </p>
                )}
              </div>

              {/* Video */}
              <div className="bg-gray-50/70 rounded-xl border border-gray-200/80 p-4 space-y-3">
                <h2 className="text-base font-bold text-gray-900 inline-flex items-center gap-2">
                  <Video size={17} className="text-emerald-600" />
                  <span>{t("details_ads.video") || "Video"}</span>
                </h2>

                {videoUrl ? (
                  <div className="rounded-xl overflow-hidden bg-black border border-gray-200">
                    <video
                      controls
                      preload="metadata"
                      key={videoUrl}
                      src={videoUrl}
                      className="w-full max-h-96 object-contain"
                    />
                  </div>
                ) : (
                  <p className="text-xs text-gray-500">
                    {t("details_ads.no_video") || "No video available."}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* SECTION 2: Left (Map) | Right (Contact) */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-gray-900 inline-flex items-center gap-2">
                    <MapPin size={17} className="text-emerald-600" />
                    <span>{t("details_ads.location") || "Map"}</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => setIsMapModalOpen(true)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    <span>Expand</span>
                    <ExternalLink size={13} />
                  </button>
                </div>

                <div
                  onClick={() => setIsMapModalOpen(true)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && setIsMapModalOpen(true)}
                  className="relative h-64 sm:h-72 rounded-xl overflow-hidden border border-gray-200 cursor-pointer bg-gray-100"
                >
                  <div className="w-full h-full pointer-events-none">
                    <MapComponent center={mapCenter} />
                  </div>
                </div>
              </div>
            </div>

            <aside className="lg:col-span-4 lg:sticky lg:top-20">
              <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-xs space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-gray-900">
                      {t("details_ads.contact_provider") || "Contact"}
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">{title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsRatingModalOpen(true);
                    }}
                    className="bg-amber-50 hover:bg-amber-100 text-amber-700 py-1.5 px-2.5 rounded-xl font-bold text-[10px] transition-colors flex items-center gap-1 shrink-0"
                  >
                    <span>⭐ Rate</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                  <button
                    type="button"
                    onClick={handleCallClick}
                    disabled={!cleanTelPhone}
                    className="w-full py-3 px-4 rounded-xl bg-gray-900 hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold transition-colors"
                  >
                    {t("details_ads.call")}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsWhatsAppModalOpen(true)}
                    className="w-full py-3 px-4 rounded-xl bg-[#25D366] hover:brightness-95 text-white text-sm font-bold transition-all"
                  >
                    {t("details_ads.whatsapp")}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-colors"
                  >
                    {t("details_ads.message")}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsRecordModalOpen(true)}
                    className="w-full py-3 px-4 rounded-xl bg-white hover:bg-gray-50 text-gray-800 border border-gray-200 text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <Mic size={17} className="text-emerald-600" />
                    <span>{t("details_ads.record_audio")}</span>
                  </button>
                </div>
              </div>
            </aside>
          </section>
        </main>

        {/* Right: Reserved Ads Slot */}
        <aside
          aria-label="Sponsored"
          className="hidden lg:block lg:col-span-3 lg:sticky lg:top-20 space-y-4"
        >
          <div className="min-h-[420px] rounded-2xl border border-dashed border-gray-300/80 bg-white/50 p-4 flex items-center justify-center text-xs text-gray-400">
            {/* Ad slot */}
          </div>
        </aside>
      </div>

      {/* MAP MODAL */}
      {isMapModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-5xl h-[80vh] rounded-2xl overflow-hidden flex flex-col shadow-2xl">
            <div className="px-6 py-4 flex justify-between items-center border-b">
              <h3 className="font-bold text-gray-900">{title}</h3>
              <button
                type="button"
                onClick={() => setIsMapModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-600"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1">
              <MapComponent center={mapCenter} />
            </div>
          </div>
        </div>
      )}

      {/* WHATSAPP MODAL */}
      {isWhatsAppModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-base text-gray-900">
                {t("details_ads.whatsapp")}
              </h3>
              <button
                type="button"
                onClick={() => setIsWhatsAppModalOpen(false)}
                className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-600"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-gray-600">
                {phoneNumber
                  ? `${title} — ${phoneNumber}`
                  : t("details_ads.no_phone") || "Phone number unavailable."}
              </p>
              <a
                href={whatsAppHref || undefined}
                target="_blank"
                rel="noopener noreferrer"
                aria-disabled={!whatsAppHref}
                onClick={(e) => {
                  if (!whatsAppHref) e.preventDefault();
                }}
                className={`w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:brightness-95 text-white py-3 rounded-xl text-sm font-bold transition-all ${
                  whatsAppHref ? "" : "opacity-50 pointer-events-none"
                }`}
              >
                <span>{t("details_ads.whatsapp")}</span>
                <ExternalLink size={16} />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* VOICE NOTE MODAL */}
      {isRecordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-base text-gray-900">
                {t("details_ads.record_audio")}
              </h3>
              <button
                type="button"
                onClick={() => {
                  cleanupRecording();
                  setIsRecording(false);
                  removeAudio();
                  setIsRecordModalOpen(false);
                }}
                className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-600"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {renderAudioRecorderBox()}
              <button
                type="button"
                onClick={handleSendMessage}
                disabled={sending || isUploadingAudio || !audioFilePath}
                className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              >
                {sending ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Send size={18} />
                )}
                <span>
                  {sending
                    ? t("details_ads.sending") || "Sending..."
                    : t("details_ads.send_message") || "Send Audio"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULL INQUIRY MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/45 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/70 shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                  <MessageSquare size={18} />
                </div>
                <h3 className="font-bold text-base text-gray-900">
                  {t("details_ads.inquire_profile")}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  cleanupRecording();
                  setIsRecording(false);
                  removeAudio();
                  setIsModalOpen(false);
                }}
                className="p-1.5 hover:bg-white rounded-lg text-gray-600"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-center gap-2 bg-gray-50 rounded-xl border border-gray-200 px-3.5 focus-within:border-emerald-600">
                  <Mail size={16} className="text-gray-400" />
                  <input
                    type="email"
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder={
                      t("details_ads.your_email") || "Your email (optional)"
                    }
                    className="w-full py-2.5 bg-transparent outline-none text-sm"
                  />
                </div>
                <div className="flex items-center gap-2 bg-gray-50 rounded-xl border border-gray-200 px-3.5 focus-within:border-emerald-600">
                  <Phone size={16} className="text-gray-400" />
                  <input
                    type="tel"
                    value={senderPhone}
                    onChange={(e) => setSenderPhone(e.target.value)}
                    placeholder={
                      t("details_ads.your_phone") || "Your phone (optional)"
                    }
                    className="w-full py-2.5 bg-transparent outline-none text-sm"
                  />
                </div>
              </div>

              {renderAudioRecorderBox()}

              {/* Multilingual Fields -> titleAr, titleFr, textAr, textFr, textEn */}
              <div className="space-y-4">
                <p className="text-xs font-bold tracking-wider text-emerald-700 uppercase">
                  {t("details_ads.titleFr")}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-600">
                      {t("details_ads.titleAr")}
                    </label>
                    <input
                      dir="rtl"
                      value={titleAr}
                      onChange={(e) => setTitleAr(e.target.value)}
                      placeholder="العنوان بالعربية"
                      className="w-full px-3.5 py-2.5 bg-gray-50 rounded-xl border border-gray-200 outline-none text-sm focus:border-emerald-600"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-600">
                      {t("details_ads.titleFr")}
                    </label>
                    <input
                      value={titleFr}
                      onChange={(e) => setTitleFr(e.target.value)}
                      placeholder="Titre en français"
                      className="w-full px-3.5 py-2.5 bg-gray-50 rounded-xl border border-gray-200 outline-none text-sm focus:border-emerald-600"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-600">
                      {t("details_ads.textAr") || "Message (AR)"}
                    </label>
                    <textarea
                      dir="rtl"
                      rows={2}
                      value={textAr}
                      onChange={(e) => setTextAr(e.target.value)}
                      placeholder="اكتب رسالتك بالعربية..."
                      className="w-full px-3.5 py-2.5 bg-gray-50 rounded-xl border border-gray-200 outline-none text-sm focus:border-emerald-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-600">
                      {t("details_ads.textFr") || "Message (FR)"}
                    </label>
                    <textarea
                      rows={2}
                      value={textFr}
                      onChange={(e) => setTextFr(e.target.value)}
                      placeholder="Votre message en français..."
                      className="w-full px-3.5 py-2.5 bg-gray-50 rounded-xl border border-gray-200 outline-none text-sm focus:border-emerald-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-600">
                      {t("details_ads.textEn") || "Message (EN)"}
                    </label>
                    <textarea
                      rows={2}
                      value={textEn}
                      onChange={(e) => setTextEn(e.target.value)}
                      placeholder="Your message in English..."
                      className="w-full px-3.5 py-2.5 bg-gray-50 rounded-xl border border-gray-200 outline-none text-sm focus:border-emerald-600"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/70 flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  cleanupRecording();
                  setIsRecording(false);
                  removeAudio();
                  setIsModalOpen(false);
                }}
                className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                {t("details_ads.cancel") || "Cancel"}
              </button>
              <button
                type="button"
                onClick={handleSendMessage}
                disabled={sending || isUploadingAudio}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              >
                {sending ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Send size={16} />
                )}
                <span>
                  {sending
                    ? t("details_ads.sending") || "Sending..."
                    : t("details_ads.send_message") || "Send"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RATING MODAL */}
      {isRatingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/45 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/70 shrink-0">
              <h3 className="font-bold text-base text-gray-900">
                {t("rating_report.title")}
              </h3>
              <button
                type="button"
                onClick={() => setIsRatingModalOpen(false)}
                className="p-1.5 hover:bg-white rounded-lg text-gray-600"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <p className="text-gray-500 text-center mb-6">
                {t("rating_report.subtitle")}
              </p>
              <RatingReportForm
                businessId={String(id ?? "")}
                onSubmitted={() => setIsRatingModalOpen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}