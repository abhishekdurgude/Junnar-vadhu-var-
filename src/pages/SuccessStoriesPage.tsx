import { useState } from 'react';
import { SUCCESS_STORIES } from '../lib/successStories';
import { Lightbox } from '../components/Lightbox';

export function SuccessStoriesPage() {
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  return (
    <div className="page">
      <h1>Success Stories</h1>
      <p className="how-subtitle">Real couples who found their perfect match through our platform</p>

      <div className="success-grid">
        {SUCCESS_STORIES.map((s) => (
          <article className="story-card" key={s.coupleNames}>
            <img
              className="story-photo"
              src={s.photo}
              alt={s.coupleNames}
              onClick={() => setLightboxUrl(s.photo)}
            />
            <div className="story-content">
              <h3>{s.coupleNames}</h3>
              <p>{s.description}</p>
              <p className="quote">"{s.quote}"</p>
            </div>
          </article>
        ))}
      </div>

      {lightboxUrl && (
        <Lightbox src={lightboxUrl} alt="Success story" onClose={() => setLightboxUrl(null)} />
      )}
    </div>
  );
}
