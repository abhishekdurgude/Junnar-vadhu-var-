import { SUCCESS_STORIES } from '../lib/successStories';

export function SuccessMarquee() {
  const items = [...SUCCESS_STORIES, ...SUCCESS_STORIES];

  return (
    <div className="marquee">
      <div className="marquee-track">
        {items.map((s, i) => (
          <span className="marquee-item" key={`${s.coupleNames}-${i}`}>
            💍 आमच्या व्यासपीठावरून <strong>{s.coupleNames}</strong> विवाहबद्ध झाले, अभिनंदन! 🎉
          </span>
        ))}
      </div>
    </div>
  );
}
