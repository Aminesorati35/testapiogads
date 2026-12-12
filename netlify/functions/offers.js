
export default async (req) => {
  if (req.method !== "GET") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405 }
    );
  }

  try {
    const apiKey = process.env.OGADS_API_KEY;
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "Missing OGAds API key" }),
        { status: 500 }
      );
    }

    const forwarded = req.headers.get("x-nf-client-connection-ip");

    const ip = forwarded || "";

    const userAgent = req.headers.get("user-agent") || "";
    const lang = req.headers.get("accept-language") || "";
    const site = req.headers.get("referer") || "";

    if (!ip || !userAgent) {
      return new Response(
        JSON.stringify({ error: "Missing visitor information" }),
        { status: 400 }
      );
    }

    const params = new URLSearchParams({
      ip,
      user_agent: userAgent,
      lang,
      site,
      max: "10",
      min: "3"
    });

    const response = await fetch(
      `https://trckapp.org/api/v2?${params}`,
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          Accept: "application/json"
        }
      }
    );

    const data = await response.json();

    return new Response(JSON.stringify(data), {
      status: response.status,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "private, no-store"
      }
    });

  } catch (error) {
    console.error("OGAds error:", error);

    return new Response(
      JSON.stringify({ error: "Server error" }),
      { status: 500 }
    );
  }
};
