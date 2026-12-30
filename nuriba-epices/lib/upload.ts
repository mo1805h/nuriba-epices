import { supabase } from "@/lib/supabase";

const BUCKET = "site-images";

export async function uploadImage(file: File, folder: string): Promise<string> {
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });
  if (error) {
    throw new Error(error.message);
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

const VIDEO_BUCKET = "recipe-videos";
export const MAX_VIDEO_MB = 50;

export async function uploadRecipeVideo(file: File): Promise<string> {
  const path = `${crypto.randomUUID()}.${file.type === "video/webm" ? "webm" : "mp4"}`;
  const { error } = await supabase.storage.from(VIDEO_BUCKET).upload(path, file, {
    cacheControl: "31536000",
    contentType: file.type,
    upsert: false,
  });
  if (error) throw new Error(error.message);
  return supabase.storage.from(VIDEO_BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Deletes a video of ours from storage (best effort, other URLs are ignored). */
export async function deleteRecipeVideo(url: string) {
  const path = url.split(`/${VIDEO_BUCKET}/`)[1];
  if (path) await supabase.storage.from(VIDEO_BUCKET).remove([decodeURIComponent(path)]);
}

/** Takes a picture from the video to use as its cover. Null if the browser can't read it. */
export function captureVideoPoster(file: File): Promise<File | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    let done = false;
    const finish = (result: File | null) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      URL.revokeObjectURL(url);
      resolve(result);
    };
    const timer = setTimeout(() => finish(null), 15000);
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.onerror = () => finish(null);
    video.onloadeddata = () => {
      video.currentTime = Math.min(1, (video.duration || 0) / 2);
    };
    video.onseeked = () => {
      const scale = Math.min(1, 720 / (video.videoWidth || 720));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(video.videoWidth * scale);
      canvas.height = Math.round(video.videoHeight * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx || !canvas.width) return finish(null);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) => finish(blob ? new File([blob], "poster.jpg", { type: "image/jpeg" }) : null),
        "image/jpeg",
        0.82
      );
    };
    video.src = url;
  });
}
