import React, { useEffect } from 'react'
import './OffersBoard.css'

const Test = () => {
  const [offers, setOffers] = React.useState([]);
  const [error, setError] = React.useState('');

  useEffect(() => {
    async function testFromFrontend() {
      try {
        const params = new URLSearchParams({
          ip: "8.8.8.8",
          user_agent: navigator.userAgent,
          max: "5",
        });

        const res = await fetch(`https://trkoffer.net/api/v2?${params.toString()}`, {
          headers: {
            Authorization: "Bearer 50535|lVq5DFeKo51YKovoN9NmFDZh7WM4GIpTQcOkRE7k25d37071",
            Accept: "application/json",
          },
        });

        const data = await res.json();
        console.log("Frontend test status:", res.status, "body:", data);

        if (!res.ok) {
          throw new Error(data?.message || `HTTP ${res.status}`);
        }

        setOffers(Array.isArray(data) ? data : data.offers || []);
      } catch (err) {
        setError(err.message || 'تعذر تحميل العروض');
      }
    }

    testFromFrontend();
  }, []);

  if (error) {
    return <p className="offers-state offers-error">{error}</p>;
  }
  return (
    <div className="offers-grid">
        
      {offers.length > 0 ? offers.map((offer, idx) => {
        const id = offer.offerid ?? offer.id ?? idx;
        const title = offer.name || offer.title || `Offer #${id}`;
        const desc = offer.adcopy || offer.description || offer.requirements || "";
        const link = offer.url || offer.link || offer.tracking_url || "#";
        const image = offer.picture || offer.icon || offer.image || "";

        return (
          <article key={id} className="offer-card">
            {image && (
              <img
                src={image}
                alt={title}
                loading="lazy"
                className="offer-icon"
              />
            )}

            <div className="offer-content">
              <h3 className="offer-title">{title}</h3>
              {desc && <p className="offer-desc">{desc}</p>}
            </div>

            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="offer-cta"
            >
              ابدأ الآن
            </a>
          </article>
        );
      }): <p>جاري تحميل العروض المتاحة لجهازك...</p>}
    </div>
  )
}

export default Test
