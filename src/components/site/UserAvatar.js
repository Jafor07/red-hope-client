function getInitials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);
  if (parts.length === 0) return "?";
  return parts.map((part) => part[0].toUpperCase()).join("");
}

/**
 * Circular user avatar. Uses the ImageBB URL when present and falls back to
 * initials when the image is missing or fails to load.
 */
export default function UserAvatar({
  user,
  className = "h-8 w-8",
  textClassName = "text-xs",
  fallbackClassName = "bg-secondary text-white",
}) {
  if (user?.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.image}
        alt=""
        referrerPolicy="no-referrer"
        className={`${className} shrink-0 rounded-full border border-base-300 bg-base-200 object-cover`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`${className} ${textClassName} ${fallbackClassName} flex shrink-0 items-center justify-center rounded-full font-semibold`}
    >
      {getInitials(user?.name)}
    </span>
  );
}
