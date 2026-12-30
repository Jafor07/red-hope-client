/**
 * Fades a block in as the page loads. The effect is plain CSS (see
 * `.reveal` in globals.css), so content is never hidden while waiting for
 * JavaScript, and it is skipped for visitors who prefer reduced motion.
 */
export default function Reveal({
  children,
  className = "",
  delay = 0,
  immediate = false,
}) {
  return (
    <div
      className={immediate ? className : `reveal ${className}`}
      style={delay && !immediate ? { animationDelay: `${delay}s` } : undefined}
    >
      {children}
    </div>
  );
}
