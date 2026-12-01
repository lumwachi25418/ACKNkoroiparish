import { useEffect, useState } from "react";
import { apiRequest, getAssetUrl } from "../lib/api";

function formatEventDate(value) {
  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(value));
}

function Events() {
  const [status, setStatus] = useState("upcoming");
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest(`/events?status=${status}`)
      .then((result) => {
        if (active) setEvents(result);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [status]);

  return (
    <section className="bg-gray-50 px-6 py-16">
      <div className="mx-auto max-w-6xl">
        <p className="text-center text-sm font-bold uppercase tracking-[0.2em] text-amber-700">
          Life together
        </p>
        <h1 className="mt-3 text-center text-4xl font-extrabold text-green-900">
          Parish Events
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-center leading-7 text-gray-600">
          Join us for worship, fellowship, and service in our community.
        </p>

        <div className="mt-9 flex justify-center gap-3" aria-label="Filter events">
          {["upcoming", "past"].map((eventStatus) => (
            <button
              key={eventStatus}
              type="button"
              onClick={() => {
                setError("");
                setLoading(true);
                setStatus(eventStatus);
              }}
              aria-pressed={status === eventStatus}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold capitalize transition ${
                status === eventStatus
                  ? "bg-green-800 text-white"
                  : "bg-white text-green-900 ring-1 ring-gray-200 hover:bg-green-50"
              }`}
            >
              {eventStatus} events
            </button>
          ))}
        </div>

        {error && (
          <p role="alert" className="mt-8 rounded-xl bg-red-50 p-4 text-center text-red-800">
            {error}
          </p>
        )}
        {loading && <p className="mt-10 text-center text-gray-600">Loading events…</p>}
        {!loading && !error && events.length === 0 && (
          <p className="mt-10 rounded-2xl bg-white p-8 text-center text-gray-600 shadow-sm">
            There are no {status} events to display right now.
          </p>
        )}

        {!loading && !error && events.length > 0 && (
          <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <article key={event.id} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
                {event.poster_url ? (
                  <img
                    src={getAssetUrl(event.poster_url)}
                    alt={`Poster for ${event.title}`}
                    className="aspect-[4/3] w-full bg-gray-100 object-cover"
                  />
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center bg-green-50 text-lg font-semibold text-green-900">
                    ACK Nkoroi Parish
                  </div>
                )}
                <div className="p-6">
                  <p className="text-sm font-semibold text-amber-700">
                    {formatEventDate(event.starts_at)}
                    {new Date(event.ends_at).getTime() !== new Date(event.starts_at).getTime()
                      && ` – ${formatEventDate(event.ends_at)}`}
                  </p>
                  <h2 className="mt-2 text-xl font-bold text-green-950">{event.title}</h2>
                  {event.location && <p className="mt-2 text-sm text-gray-600">{event.location}</p>}
                  {event.description && (
                    <p className="mt-4 whitespace-pre-line leading-7 text-gray-700">{event.description}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default Events;