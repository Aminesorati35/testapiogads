import { useEffect, useState } from "react";
import "./OffersBoard.css";

export default function OffersBoard({ sessionId = "", maxOffers = 8, ctype = "" }) {
  const [offers, setOffers] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | empty | error
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadOffers() {
      try {
        setStatus("loading");
        setErrorMsg("");

        const params = new URLSearchParams({
          site: window.location.href,
          max: String(maxOffers),
          min: "1",
        });

        if (sessionId) params.set("aff_sub4", sessionId);
        if (ctype) params.set("ctype", String(ctype));

        const res = await fetch(`/api/offers?${params.toString()}`, {
          headers: { Accept: "application/json" },
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data?.message || data?.error || `HTTP ${res.status}`);
        }

        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.offers)
          ? data.offers
          : Array.isArray(data?.data)
          ? data.data
          : [];

        if (!isMounted) return;
        setOffers(list);
        setStatus(list.length > 0 ? "ready" : "empty");
      } catch (err) {
        if (!isMounted) return;
        setErrorMsg(err.message || "تعذر تحميل العروض حالياً");
        setStatus("error");
      }
    }

    loadOffers();

    return () => {
      isMounted = false;
    };
  }, [sessionId, maxOffers, ctype]);

  if (status === "loading") {
    return (
      <div className="offers-state">
        <div className="offers-spinner" />
        <p>جاري تحميل العروض المتاحة لجهازك...</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="offers-state offers-error">
        <p>وقع خطأ أثناء جلب العروض: {errorMsg}</p>
      </div>
    );
  }

  if (status === "empty") {
    return (
      <div className="offers-state">
        <p>لا توجد عروض متاحة حالياً لمنطقتك أو جهازك. تأكد من تعطيل AdBlock وحاول مرة أخرى.</p>
      </div>
    );
  }

  return (
    <div className="offers-grid">
      {offers.map((offer, idx) => {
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
      })}
    </div>
  );
}