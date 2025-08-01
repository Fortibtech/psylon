// src/pages/practitioner/ProfilePage.tsx

import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Cropper from "react-easy-crop";
import { getCroppedImg } from "../../utils/cropImage";
import { Area } from "react-easy-crop";

interface FormData {
  nom: string;
  prenom: string;
  timezone: string;
  speciality: string;
  bio: string;
  rawPhotoFile?: File;   // fichier original choisi par l’utilisateur
  photoFileBlob?: Blob;  // blob recadré avant envoi
}

const ProfilePage: React.FC = () => {
  const { user, practitioner, logout } = useAuth();
  const navigate = useNavigate();

  // Initialiser le formulaire à partir de ce qu’il y a dans le contexte Auth
  const [formData, setFormData] = useState<FormData>({
    nom: user?.nom || "",
    prenom: user?.prenom || "",
    timezone:
      user?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
    speciality: practitioner?.speciality || "",
    bio: practitioner?.bio || "",
    rawPhotoFile: undefined,
    photoFileBlob: undefined,
  });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // ─────────── États pour le Cropper ───────────
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState<number>(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(
    null
  );
  const [showCropper, setShowCropper] = useState<boolean>(false);
  // ──────────────────────────────────────────────

  // Mettre à jour formData quand user/practitioner chargés
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        nom: user.nom || "",
        prenom: user.prenom || "",
        timezone: user.timezone || "",
      }));
    }
    if (practitioner) {
      setFormData((prev) => ({
        ...prev,
        speciality: practitioner.speciality,
        bio: practitioner.bio,
      }));
    }
  }, [user, practitioner]);

  // 1) Lecture du fichier brut et création d’un DataURL pour le Cropper
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setFormData((prev) => ({ ...prev, rawPhotoFile: file }));

      // Créer un DataURL pour l’afficher dans <Cropper>
      const reader = new FileReader();
      reader.addEventListener("load", () => {
        setImageSrc(reader.result as string);
        setShowCropper(true);
      });
      reader.readAsDataURL(file);
    }
  };

  // 2) À chaque déplacement du cadre de recadrage, on stocke l’aire en pixels
  const onCropComplete = useCallback(
    (_croppedArea: Area, croppedAreaPixels: Area) => {
      setCroppedAreaPixels(croppedAreaPixels);
    },
    []
  );

  // 3) Après validation du recadrage : transformer imageSrc+croppedAreaPixels en Blob
  const generateCroppedImage = useCallback(async () => {
    if (!imageSrc || !croppedAreaPixels) return;
    try {
      const croppedBlob = await getCroppedImg(imageSrc, croppedAreaPixels);
      setFormData((prev) => ({ ...prev, photoFileBlob: croppedBlob }));
      setShowCropper(false);
    } catch (e) {
      console.error("Erreur lors du recadrage :", e);
      setError("Impossible de recadrer l’image.");
      setShowCropper(false);
    }
  }, [imageSrc, croppedAreaPixels]);

  // 4) Mise à jour des champs texte (nom, prénom, etc.)
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 5) Soumission du formulaire complet
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsSubmitting(true);

    try {
      // ─────── PATCH partiel de l’User (nom, prénom, timezone) en JSON-LD ───────
      if (user) {
        await axios.patch(
          `/api/users/${user.id}`,
          JSON.stringify({
            "@context": "/api/contexts/User",
            "@id": `/api/users/${user.id}`,
            "@type": "User",
            nom: formData.nom,
            prenom: formData.prenom,
            timezone: formData.timezone,
          }),
          {
            headers: {
              "Content-Type": "application/ld+json",
              Accept: "application/ld+json",
            },
          }
        );
      }

      // ─────── PUT (multipart) ou PATCH JSON-LD pour Practitioner ───────
      if (practitioner) {
        const hasNewPhoto = !!formData.photoFileBlob;
        if (hasNewPhoto) {
          // On crée un FormData complet (PUT), en incluant photoFile et user
          const form = new FormData();
          form.append("speciality", formData.speciality);
          form.append("bio", formData.bio);

          // Transformer Blob recadré en File pour Symfony
          const croppedFile = new File(
            [formData.photoFileBlob!],
            "avatar.jpg",
            { type: "image/jpeg" }
          );
          // **Le champ doit s’appeler “photoFile” (nom de la propriété Vich)**
          form.append("photoFile", croppedFile);

          // Ré-envoyer la relation “user” pour ne pas la perdre
          form.append("user", `/api/users/${user?.id}`);

          await axios.put(`/api/practitioners/${practitioner.id}`, form, {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          });
        } else {
          // Aucune nouvelle photo : patch JSON-LD partiel
          await axios.patch(
            `/api/practitioners/${practitioner.id}`,
            JSON.stringify({
              "@context": "/api/contexts/Practitioner",
              "@id": `/api/practitioners/${practitioner.id}`,
              "@type": "Practitioner",
              speciality: formData.speciality,
              bio: formData.bio,
            }),
            {
              headers: {
                "Content-Type": "application/ld+json",
                Accept: "application/ld+json",
              },
            }
          );
        }
      }

      setSuccess("Profil mis à jour !");
      // On recharge la page pour récupérer la nouvelle URL de la photo si nécessaire
      window.location.reload();
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.violations
          ? err.response.data.violations
              .map((v: any) => v.message)
              .join(", ")
          : err.response?.data?.message || "Erreur lors de la mise à jour."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) {
    return <div>Chargement du profil…</div>;
  }

  return (
    <div className="max-w-3xl mx-auto bg-white p-6 rounded-lg shadow-lg space-y-6">
      <h2 className="text-2xl font-semibold text-sea-green-dark">Mon profil</h2>

      {error && (
        <div className="p-2 bg-red-100 text-red-800 border border-red-200 rounded">
          {error}
        </div>
      )}
      {success && (
        <div className="p-2 bg-green-100 text-green-800 border border-green-200 rounded">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Nom / Prénom */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Nom</label>
            <input
              name="nom"
              type="text"
              value={formData.nom}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded focus:ring sea-green focus:border-sea-green"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-1">Prénom</label>
            <input
              name="prenom"
              type="text"
              value={formData.prenom}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded focus:ring sea-green focus:border-sea-green"
              required
            />
          </div>
        </div>

        {/* Fuseau horaire */}
        <div>
          <label className="block text-sm text-gray-700 mb-1">
            Fuseau horaire
          </label>
          <select
            name="timezone"
            value={formData.timezone}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 rounded focus:ring sea-green focus:border-sea-green"
          >
            {Intl.supportedValuesOf("timeZone").map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
        </div>

        {/* Spécialité & Bio (si c’est un praticien) */}
        {practitioner && (
          <>
            <div>
              <label className="block text-sm text-gray-700 mb-1">
                Spécialité
              </label>
              <input
                name="speciality"
                type="text"
                value={formData.speciality}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded focus:ring sea-green focus:border-sea-green"
                required
              />
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-1">Bio</label>
              <textarea
                name="bio"
                rows={4}
                value={formData.bio}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded focus:ring sea-green focus:border-sea-green"
                required
              />
            </div>

            {/* Upload + aperçu avant recadrage */}
            <div className="space-y-2">
              <label className="block text-sm text-gray-700 mb-1">
                Photo de profil (optionnel)
              </label>
              <input
                name="photoFile"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="w-full"
              />

              {/* Si on a déjà une photo en base et qu’aucune nouvelle sélection n’est faite */}
              {practitioner.photoUrl && !imageSrc && (
                <img
                  src={practitioner.photoUrl}
                  alt="Photo praticien"
                  className="mt-2 h-24 w-24 object-cover rounded-full"
                />
              )}

              {/* Si on a sélectionné une nouvelle image (imageSrc != null) et qu’on n’est pas encore dans le cropper */}
              {imageSrc && !showCropper && (
                <div className="mt-2 flex items-center">
                  <img
                    src={imageSrc}
                    alt="Aperçu avant recadrage"
                    className="h-24 w-24 object-cover rounded-full border"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCropper(true)}
                    className="ml-2 px-2 py-1 bg-blue-500 text-white rounded"
                  >
                    Recadrer
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-4 px-4 py-2 bg-sea-green hover:bg-sea-green-accent text-white rounded transition disabled:opacity-50"
        >
          {isSubmitting ? "Enregistrement…" : "Enregistrer les changements"}
        </button>
      </form>

      {/* Bouton Déconnexion */}
      <button
        onClick={() => {
          logout();
          navigate("/login");
        }}
        className="mt-6 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded transition"
      >
        Déconnexion
      </button>

      {/* ───── Modal de recadrage (Cropper) ───── */}
      {showCropper && imageSrc && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-4 rounded-lg w-11/12 max-w-lg">
            <h3 className="text-lg font-medium mb-2">Recadrer la photo</h3>
            <div className="relative w-full h-64 bg-gray-200">
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                onCropChange={setCrop}
                onCropComplete={onCropComplete}
                onZoomChange={setZoom}
              />
            </div>
            <div className="mt-4 flex justify-between items-center">
              <input
                type="range"
                min={1}
                max={3}
                step={0.1}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-2/3"
              />
              <button
                onClick={() => {
                  setImageSrc(null);
                  setFormData((prev) => ({
                    ...prev,
                    rawPhotoFile: undefined,
                    photoFileBlob: undefined,
                  }));
                  setShowCropper(false);
                }}
                className="px-3 py-1 bg-gray-300 rounded"
              >
                Annuler
              </button>
              <button
                onClick={() => generateCroppedImage()}
                className="px-3 py-1 bg-green-500 text-white rounded"
              >
                Valider
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
