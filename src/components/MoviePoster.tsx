import { useState } from 'react';
import { Clapperboard } from 'lucide-react';

type MoviePosterProps = {
  poster: string;
  title: string;
  className?: string;
  loading?: 'eager' | 'lazy';
};

function MoviePoster({
  poster,
  title,
  className = 'movie-poster',
  loading = 'lazy',
}: MoviePosterProps) {
  const [hasError, setHasError] = useState(false);

  if (!poster || hasError) {
    return (
      <div
        className={`${className} movie-poster-fallback`}
        role="img"
        aria-label={`${title} poster unavailable`}
      >
        <Clapperboard size={30} aria-hidden="true" />
        <span>Poster unavailable</span>
      </div>
    );
  }

  return (
    <img
      className={className}
      src={poster}
      alt={`${title} poster`}
      loading={loading}
      onError={() => setHasError(true)}
    />
  );
}

export default MoviePoster;
