import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export async function uploadScenarioThumbnail(firestoreId: string, file: File): Promise<string> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error(
      "Cloudinary yapılandırması eksik. NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ve NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET env değerlerini ekleyin."
    );
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);
  formData.append("folder", "scenario-thumbnails");
  formData.append("public_id", firestoreId);

  const timeout = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error("Yükleme zaman aşımına uğradı.")), 30000)
  );

  const uploadPromise = fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body: formData,
  }).then(async (res) => {
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.error?.message ?? `Cloudinary hatası (${res.status})`);
    }
    return res.json() as Promise<{ secure_url: string }>;
  });

  const { secure_url } = await Promise.race([uploadPromise, timeout]);

  await updateDoc(doc(db, "scenarios", firestoreId), { thumbnailUrl: secure_url });
  return secure_url;
}
