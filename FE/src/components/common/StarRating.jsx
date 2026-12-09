import { Star } from 'lucide-react';

export default function StarRating({ value = 5, onChange, readOnly = false, size = 20 }) {
  return (
    <div className="star-rating-row" role={readOnly ? undefined : 'radiogroup'} aria-label="Rating">
      {[1, 2, 3, 4, 5].map((score) => {
        const filled = score <= value;
        if (readOnly) {
          return (
            <Star
              key={score}
              size={size}
              fill={filled ? '#E5A00D' : 'none'}
              color={filled ? '#E5A00D' : '#C9BBD1'}
            />
          );
        }
        return (
          <button
            key={score}
            type="button"
            className="star-btn"
            aria-label={`Rate ${score} star${score > 1 ? 's' : ''}`}
            aria-checked={score === value}
            role="radio"
            onClick={() => onChange?.(score)}
          >
            <Star
              size={size}
              fill={filled ? '#E5A00D' : 'none'}
              color={filled ? '#E5A00D' : '#C9BBD1'}
            />
          </button>
        );
      })}
    </div>
  );
}
