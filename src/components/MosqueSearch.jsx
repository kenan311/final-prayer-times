import { useEffect, useMemo, useState } from "react";
import { MapPin, Search } from "lucide-react";

export default function MosqueSearch({
  mosques,
  selectedMosque,
  onSearch,
  onSelect,
  glassClass,
}) {
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      onSearch(term);
    }, 250);

    return () => window.clearTimeout(timeout);
  }, [onSearch, term]);

  const label = useMemo(() => {
    if (!selectedMosque) return "";
    return [selectedMosque.name, selectedMosque.city].filter(Boolean).join(" - ");
  }, [selectedMosque]);

  return (
    <div className="relative w-full">
      <label className="sr-only" htmlFor="mosque-search">
        Search mosque
      </label>
      <div className={`${glassClass} flex items-center gap-3 rounded-2xl px-4 py-3`}>
        <Search className="h-5 w-5 shrink-0 opacity-75" aria-hidden="true" />
        <input
          id="mosque-search"
          value={term}
          onChange={(event) => {
            setTerm(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={label || "Kërko xhami në Kosovë"}
          className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-current placeholder:opacity-65"
          autoComplete="off"
        />
      </div>

      {open ? (
        <div className={`${glassClass} absolute z-30 mt-2 max-h-72 w-full overflow-auto rounded-2xl p-2`}>
          {mosques.length > 0 ? (
            mosques.map((mosque) => (
              <button
                key={mosque.id}
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  onSelect(mosque);
                  setTerm("");
                  setOpen(false);
                }}
                className="flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-white/20"
              >
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 opacity-75" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{mosque.name}</span>
                  <span className="block truncate text-sm opacity-75">
                    {[mosque.city, mosque.municipality, mosque.address]
                      .filter(Boolean)
                      .join(" - ") || "Kosovo"}
                  </span>
                </span>
              </button>
            ))
          ) : (
            <p className="px-3 py-4 text-sm opacity-80">Nuk u gjet asnjë xhami.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
