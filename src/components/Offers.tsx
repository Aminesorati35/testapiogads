
import { useEffect, useState } from "react";

interface Offer {
  id?: string | number;
  name?: string;
  description?: string;
  link?: string;
}

interface OffersResponse {
  success?: boolean;
  offers?: Offer[] | null;
  error?: string;
}

export default function Offers() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function getOffers() {
      try {
        const response = await fetch("/api/offers");
        const data: OffersResponse = await response.json();

        if (!response.ok || data.success === false) {
          throw new Error(data.error || "Failed to load offers");
        }

        setOffers(data.offers || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unknown error"
        );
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
          <h3>{offer.name || "Offer"}</h3>

          <p>{offer.description || ""}</p>

          {offer.link && (
            <a
              href={offer.link}
              target="_blank"
              rel="noopener noreferrer"
            >
              Complete Offer
            </a>
          )}
        </div>
      ))}
    </div>
  );
}
