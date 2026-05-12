import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { doc, updateDoc } from "firebase/firestore";
import { db, storage } from "@/lib/firebase";

export async function uploadScenarioThumbnail(firestoreId: string, file: File): Promise<string> {
  const storageRef = ref(storage, `scenario-thumbnails/${firestoreId}`);
  await uploadBytes(storageRef, file);
  const url = await getDownloadURL(storageRef);
  await updateDoc(doc(db, "scenarios", firestoreId), { thumbnailUrl: url });
  return url;
}
