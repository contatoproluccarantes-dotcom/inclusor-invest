import React, { useState, useEffect } from "react";
import { backend } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { Upload, Save, Check, Image as ImageIcon } from "lucide-react";

const slideFields = [
  { num: 1, label: "Slide 1" },
  { num: 2, label: "Slide 2" },
  { num: 3, label: "Slide 3" },
];

export default function WelcomeEditor() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const isAdmin = user?.role === "admin";
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploadingSlide, setUploadingSlide] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await backend.functions.invoke("getWelcomeContent", {});
        if (res.data?.content) {
          setForm(res.data.content);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleUpload = async (slideNum, file) => {
    setUploadingSlide(slideNum);
    try {
      const { file_url } = await backend.integrations.Core.UploadFile({ file });
      setForm({ ...form, [`slide${slideNum}_image_url`]: file_url });
    } catch (e) {
      console.error(e);
    } finally {
      setUploadingSlide(null);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await backend.functions.invoke("saveWelcomeContent", {
        slide1_heading: form.slide1_heading || "",
        slide1_body: form.slide1_body || "",
        slide1_image_url: form.slide1_image_url || "",
        slide2_heading: form.slide2_heading || "",
        slide2_body: form.slide2_body || "",
        slide2_image_url: form.slide2_image_url || "",
        slide3_heading: form.slide3_heading || "",
        slide3_body: form.slide3_body || "",
        slide3_image_url: form.slide3_image_url || "",
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      console.error(e);
      alert("Erro ao salvar. Verifique se você é administrador.");
    } finally {
      setSaving(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="bg-white dark:bg-mCard rounded-3xl p-6 text-center shadow-lg">
        <p className="text-sm text-mTextMuted">{t("Apenas administradores podem editar a Welcome Screen.")}</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-4 border-gray-200 dark:border-mCard border-t-mGreen rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {slideFields.map(({ num, label }) => {
        const headingKey = `slide${num}_heading`;
        const bodyKey = `slide${num}_body`;
        const imageKey = `slide${num}_image_url`;
        return (
          <div key={num} className="bg-white dark:bg-mCard rounded-3xl p-5 shadow-lg">
            <h3 className="font-heading font-bold text-sm text-black dark:text-mText mb-4">{t(label)}</h3>

            <div className="mb-3">
              <label className="text-xs font-semibold text-mTextMuted mb-1 block">{t("Título")}</label>
              <textarea
                value={form[headingKey] || ""}
                onChange={(e) => setForm({ ...form, [headingKey]: e.target.value })}
                placeholder={t("Título do slide (use \\n para quebra de linha)")}
                rows={2}
                className="w-full bg-mInput rounded-xl px-4 py-2.5 text-sm text-mText outline-none focus:ring-2 focus:ring-mGreen placeholder:text-mTextMuted resize-none"
              />
            </div>

            <div className="mb-3">
              <label className="text-xs font-semibold text-mTextMuted mb-1 block">{t("Texto (opcional)")}</label>
              <textarea
                value={form[bodyKey] || ""}
                onChange={(e) => setForm({ ...form, [bodyKey]: e.target.value })}
                placeholder={t("Texto de apoio do slide")}
                rows={2}
                className="w-full bg-mInput rounded-xl px-4 py-2.5 text-sm text-mText outline-none focus:ring-2 focus:ring-mGreen placeholder:text-mTextMuted resize-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-mTextMuted mb-1 block">{t("Imagem")}</label>
              <div className="flex items-center gap-3">
                {form[imageKey] ? (
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-mInput flex-shrink-0">
                    <img src={form[imageKey]} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-mInput flex items-center justify-center flex-shrink-0">
                    <ImageIcon size={20} className="text-mTextMuted" />
                  </div>
                )}
                <label className="cursor-pointer px-4 py-2 rounded-full bg-mInput text-mTextMuted text-xs font-semibold hover:bg-mInput/80 transition-colors flex items-center gap-1.5">
                  <Upload size={14} />
                  {uploadingSlide === num ? t("Enviando...") : form[imageKey] ? t("Trocar imagem") : t("Enviar imagem")}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => e.target.files[0] && handleUpload(num, e.target.files[0])}
                  />
                </label>
                {form[imageKey] && (
                  <button
                    onClick={() => setForm({ ...form, [imageKey]: "" })}
                    className="text-xs text-red-500 font-medium"
                  >
                    {t("Remover")}
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}

      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full py-3.5 rounded-2xl bg-mGreen text-onAccent font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-40 active:scale-[0.98] transition-transform"
      >
        {saving ? t("Salvando...") : saved ? <><Check size={18} /> {t("Salvo!")}</> : <><Save size={18} /> {t("Salvar Welcome Screen")}</>}
      </button>
    </div>
  );
}