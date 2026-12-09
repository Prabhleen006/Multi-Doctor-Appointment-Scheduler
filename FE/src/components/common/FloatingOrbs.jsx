export default function FloatingOrbs({ variant = 'hero' }) {
  return (
    <div className={`floating-orbs floating-orbs-${variant}`} aria-hidden="true">
      <span className="orb orb-1" />
      <span className="orb orb-2" />
      <span className="orb orb-3" />
      {variant === 'hero' && <span className="orb-ring" />}
    </div>
  );
}
