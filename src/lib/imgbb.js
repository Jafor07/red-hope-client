const ALLOWED_AVATAR_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

/** Client-side check for friendlier UX. ImageBB enforces its own limits too. */
export function validateAvatarFile(file) {
  if (!file) return "Profile photo is required.";
  if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
    return "Use a JPG, PNG, WebP or GIF image.";
  }
  if (file.size > MAX_AVATAR_BYTES) {
    return "Image must be 2 MB or smaller.";
  }
  return "";
}

/**
 * Uploads an avatar to ImageBB and returns the hosted display URL.
 * The ImageBB key is a public client key (NEXT_PUBLIC_IMGBB_API_KEY).
 */
export async function uploadAvatar(file) {
  const validationError = validateAvatarFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Avatar upload is not configured. Add NEXT_PUBLIC_IMGBB_API_KEY to .env.local.",
    );
  }

  const formData = new FormData();
  formData.append("image", file, file.name || "avatar");

  let response;
  try {
    response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      { method: "POST", body: formData },
    );
  } catch {
    throw new Error(
      "Could not reach the image service. Check your connection and try again.",
    );
  }

  const json = await response.json().catch(() => ({}));
  const url = json?.data?.display_url;

  if (
    !response.ok ||
    !json?.success ||
    typeof url !== "string" ||
    !url.startsWith("https://")
  ) {
    throw new Error("Avatar upload failed. Please try again.");
  }

  return url;
}
