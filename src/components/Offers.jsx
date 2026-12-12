
import { useEffect, useState } from "react";

export default function Offers() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function getOffers() {
      try {
        const response = await fetch("/api/offers");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Could not load offers");
        }

        setOffers(data.offers || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    getOffers();
  }, []);

  if (loading) return <p>Loading offers...</p>;

  if (error) return <p>{error}</p>;

  if (!offers.length) return <p>No offers available.</p>;

  return (
    <div className="offers-grid">
      {offers.map((offer, index) => (
        <div className="offer-card" key={offer.id || index}>
          <h3>{offer.name}</h3>
          <p>{offer.description}</p>

          <a
            href={offer.link}
            target="_blank"
            rel="noopener noreferrer"
          >
            Complete Offer
          </a>
        </div>
      ))}
    </div>
  );
}
