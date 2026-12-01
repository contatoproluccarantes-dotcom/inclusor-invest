import React, { useRef, useState } from "react";
import { backend } from "@/api/client";
import { Camera, User } from "lucide-react";

export default function ProfilePhotoUpload({ photoUrl, onPhotoChange }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await backend.integrations.Core.UploadFile({ file });
      onPhotoChange(file_url);
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => fileInputRef.current?.click()}
        className="w-28 h-28 rounded-full overflow-hidden bg-mInput flex items-center justify-center hover:opacity-80 transition-opacity relative group flex-shrink-0"
      >
        {photoUrl ? (
          <img src={photoUrl} alt="Foto do perfil" className="w-full h-full object-cover" />
        ) : (
          <User size={48} className="text-mTextMuted" />
        )}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <Camera size={24} className="text-white" />
        </div>
      </button>
      {uploading && (
        <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleUpload}
        className="hidden"
      />
    </div>
  );
}