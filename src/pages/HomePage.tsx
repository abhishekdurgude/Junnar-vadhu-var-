import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SUCCESS_STORIES } from '../lib/successStories';
import { SuccessMarquee } from '../components/SuccessMarquee';
import { Lightbox } from '../components/Lightbox';
import heroIllustration from '../assets/hero-illustration.svg';

const FEATURES = [
  { icon: '👰', title: 'वधू माहिती', text: 'योग्य वधूंची संपूर्ण माहिती पहा' },
  { icon: '🤵', title: 'वर माहिती', text: 'योग्य वरांची संपूर्ण माहिती पहा' },
  { icon: '🔒', title: 'सुरक्षित माहिती', text: 'नियंत्रित व सन्मानपूर्वक पद्धतीने माहिती उपलब्ध' },
  { icon: '❤️', title: 'योग्य जुळणी', text: 'कुटुंबासाठी योग्य जोडीदाराचा पर्याय शोधा' },
];

const STEPS = [
  { icon: '🌐', title: 'Visit the Website', text: 'Open the website and browse through available biodata profiles.' },
  { icon: '👤', title: 'Select Profile Type', text: 'Choose Looking for Male or Looking for Female to see profiles.' },
  { icon: '🔍', title: 'Choose a Biodata', text: 'Browse the profiles and note the unique Profile Code of profiles you like.' },
];

const TERMS = [
  'एकदा भरलेली फी कोणत्याही सबबी खाली परत मिळणार नाही.',
  'केंद्रात फक्त मराठा समाजाच्या वधूवरांची नोंदणी केली जाते.',
  'वेबसाईटवर Search Option मधून वय, उंची, मंगळ, शिक्षण, सरकारी/खाजगी नोकरी किंवा व्यवसाय/ठिकाण, मूळ गाव या सर्वांवरून फोटोसह स्थळे शोधता येतात.',
  'वृत्तपत्रांमध्ये केंद्रातर्फे देण्यात येणाऱ्या जाहिरातींमध्ये केंद्रात नोंदविलेल्या सर्व स्थळांची माहिती देण्यात येत नाही याची कृपया नोंद घ्यावी.',
  'विवाह योग्य केंद्रातर्फे किंवा स्वप्रेरणेने जुळून आल्यावर त्या संबंधीची माहिती कार्यालयास कळवावी. केंद्रातर्फे विवाहयोग्य जमल्यास देणगी द्यावी लागत नाही.',
  'आपण घेतलेल्या स्थळांच्या माहितीची खातरजमा आपल्या नातलग, मित्र मंडळी मार्फत करून घ्यावी. भविष्यात काही प्रश्न उपस्थित झाल्यास त्यास केंद्र जबाबदार राहणार नाही. ती जबाबदारी सभासदांची आहे.',
  'नाव नोंदणी नंतर विवाह जमेलच किंवा अमुक दिवसात विवाह जमेल याची खात्री किंवा हमी केंद्र देऊ शकत नाही.',
  'पालकांनी मुला / मुलींचा बायोडाटा पाहून त्यांची शैक्षणिक पात्रता, आर्थिक क्षमता, शारीरिक अनुरूपता व अपेक्षा लक्षात घेऊन त्या प्रमाणे स्थळे घ्यावीत.',
  'केंद्राकडून नेलेल्या माहितीचा कोणीही गैरवापर करता कामा नये. तसे आढळल्यास संबंधित सभासदाचे सभासदत्व त्वरित रद्द केले जाईल.',
];

export function HomePage() {
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  return (
    <div>
      <SuccessMarquee />
      <section className="hero" id="home">
        <div className="hero-inner">
          <div className="hero-content">
            <p className="hero-eyebrow">योग्य जोडीदाराच्या शोधाची सुरुवात इथून करा ❤️</p>
            <h1 className="hero-title-mr">जुन्नर वधू-वर सूचक मंडळ</h1>
            <p className="hero-title-en">Junnar Vadhu-Var Suchak Mandal</p>
            <p className="hero-desc">
              जुन्नर परिसरातील कुटुंबांसाठी विश्वासार्ह वधू-वर माहितीचे व्यासपीठ. सोप्या आणि सन्मानपूर्वक पद्धतीने योग्य जोडीदार शोधा.
            </p>
            <div className="hero-actions">
              <Link to="/login" className="btn btn-hero-primary">लॉगिन करा</Link>
              <a href="#about" className="btn btn-hero-secondary">अधिक माहिती</a>
            </div>
          </div>
          <div className="hero-visual">
            <img src={heroIllustration} alt="वधू-वर आणि विवाह अंगठ्या" />
          </div>
        </div>
      </section>

      <section className="section features-section" id="features">
        <h2>आमची वैशिष्ट्ये</h2>
        <p className="how-subtitle">कुटुंबासाठी विश्वासार्ह आणि सोपी विवाह सेवा</p>
        <div className="features-grid">
          {FEATURES.map((f) => (
            <div className="feature-card" key={f.title}>
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section stats-section">
        <div className="stats-grid">
          <div className="stat-item">
            <div className="stat-number">100+</div>
            <div className="stat-label">यशस्वी विवाह</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">100%</div>
            <div className="stat-label">जुन्नर व परिसर केंद्रित</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">₹2000</div>
            <div className="stat-label">परवडणारी सदस्यता</div>
          </div>
        </div>
      </section>

      <section className="section" id="about">
        <h2>आमच्याबद्दल (About Us)</h2>
        <p>
          हे व्यासपीठ खास <strong>जुन्नर परिसरासाठी</strong> तयार करण्यात आले आहे. कुटुंबांना येथे वधू-वरांची
          बायोडेटा माहिती पाहता येते, मूलभूत जुळणी करता येते आणि पुढील माहितीसाठी संपर्क साधता येतो. हे प्लॅटफॉर्म{' '}
          <strong>सविता दुरगुडे</strong> यांच्या व्यवस्थापनाखाली चालवले जाते, जे जुन्नरमधील कुटुंबांना विश्वासार्ह
          आणि सन्मानपूर्वक पद्धतीने योग्य जोडीदार शोधण्यात मदत करण्यासाठी समर्पित आहेत.
        </p>
      </section>

      <section className="section success-section" id="success-stories">
        <h2>Success Stories</h2>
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
        <Link to="/success-stories" className="btn success-more-btn">View All Success Stories</Link>
      </section>

      <section className="section how-section" id="how-it-works">
        <h2>How To Use This Site</h2>
        <p className="how-subtitle">Follow these simple steps to find your perfect match</p>
        <div className="steps-grid">
          {STEPS.map((s, i) => (
            <div className="step-card" key={s.title}>
              <div className="step-number">{i + 1}</div>
              <div className="step-icon">{s.icon}</div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section subscription-section" id="subscription">
        <h2>Subscription Plan</h2>
        <p className="how-subtitle">Simple, affordable, and transparent pricing</p>
        <div className="plan-card">
          <div className="plan-badge">Most Popular</div>
          <div className="plan-price">₹2000</div>
          <div className="plan-duration">for 6 Months</div>
          <ul className="plan-features">
            <li>✅ Access to All biodatas</li>
            <li>✅ Can Access 30 contact numbers</li>
            <li>✅ Full biodata with contact details sent on WhatsApp</li>
            <li>✅ Both Male &amp; Female profiles available</li>
            <li>✅ Junnar &amp; nearby area profiles only</li>
            <li>✅ Personal support by Savita Durgude</li>
          </ul>
          <a
            href="https://wa.me/917977208361?text=Hello%2C%20I%20want%20to%20subscribe%20to%20the%20matrimonial%20plan."
            target="_blank"
            rel="noreferrer"
            className="btn btn-whatsapp"
            style={{ fontSize: 16, padding: '12px 28px' }}
          >
            💬 Subscribe Now via WhatsApp
          </a>
        </div>
      </section>

      <section className="section terms-section" id="terms">
        <h2>अटी व शर्ती (Terms &amp; Conditions)</h2>
        <ol className="terms-list">
          {TERMS.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ol>
      </section>

      <section className="section contact-section" id="contact">
        <h2>Contact</h2>
        <div className="contact-grid">
          <div className="contact-item">
            <span className="contact-icon">👤</span>
            <div>
              <strong>Admin</strong>
              <p>Savita Durgude</p>
            </div>
          </div>
          <div className="contact-item">
            <span className="contact-icon">📞</span>
            <div>
              <strong>Phone / WhatsApp</strong>
              <p><a href="https://wa.me/917977208361" target="_blank" rel="noreferrer">+91 79772 08361</a></p>
            </div>
          </div>
          <div className="contact-item">
            <span className="contact-icon">📧</span>
            <div>
              <strong>Email</strong>
              <p>junnarvadhuvar@gmail.com</p>
            </div>
          </div>
        </div>
      </section>

      {lightboxUrl && (
        <Lightbox src={lightboxUrl} alt="Success story" onClose={() => setLightboxUrl(null)} />
      )}
    </div>
  );
}
