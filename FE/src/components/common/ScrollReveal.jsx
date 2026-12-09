import { useInView } from '../../hooks/useInView';

export default function ScrollReveal({
  children,
  variant = 'fade-up',
  delay = 0,
  className = '',
  style = {}
}) {
  const { ref, isVisible } = useInView();

  return (
    <div
      ref={ref}
      className={`reveal-base reveal-${variant} ${isVisible ? 'is-visible' : ''} ${className}`.trim()}
      style={{
        transitionDelay: isVisible && delay ? `${delay}ms` : '0ms',
        ...style
      }}
    >
      {children}
    </div>
  );
}
