import { useEffect, useState } from 'react';
import { getMediaUrl } from '../utils';

export default function MediaImage({
  src,
  alt = '',
  className = '',
  linkToOriginal = false,
  fallback = null,
}) {
  const [failed, setFailed] = useState(false);
  const url = getMediaUrl(src);

  useEffect(() => {
    setFailed(false);
  }, [url]);

  if (!url || failed) {
    return fallback;
  }

  const imgEl = (
    <img
      src={url}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );

  if (linkToOriginal) {
    return (
      <a href={url} target="_blank" rel="noreferrer" className="block">
        {imgEl}
      </a>
    );
  }

  return imgEl;
}