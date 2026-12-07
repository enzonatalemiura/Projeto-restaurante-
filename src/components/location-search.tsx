import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { MapPin, X } from "lucide-react";
import { fetchLocationSuggestions, type LocationSuggestion } from "@/lib/location-search";

export function LocationSearch({
  value,
  onChange,
  deviceLocationActive = false,
  deviceLocationName = "",
}: {
  deviceLocationActive?: boolean;
  deviceLocationName?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [data, setData] = useState<LocationSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const suggestions = data;
  const suggestionsOpen = open && !deviceLocationActive;
  const canSearch = value.trim().length >= 2 || /^\d/.test(value.trim());
  useEffect(() => {
    setData([]);
    setActive(-1);
    setError(false);
    setLoading(false);
    if (!suggestionsOpen || !canSearch) return;
    const controller = new AbortController();
    setLoading(true);
    const timer = setTimeout(() => {
      void fetchLocationSuggestions(value.trim(), controller.signal)
        .then((rows) => {
          if (!controller.signal.aborted) setData(rows);
        })
        .catch(() => {
          if (!controller.signal.aborted) setError(true);
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value, suggestionsOpen, canSearch]);
  function select(item: LocationSuggestion) {
    input.current?.focus();
    onChange(item.kind === "city" ? "Winnipeg" : `${item.name}, Winnipeg`);
    setOpen(false);
    setActive(-1);
  }
  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setOpen(false);
      setActive(-1);
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActive((current) =>
        suggestions.length
          ? current < 0
            ? event.key === "ArrowDown"
              ? 0
              : suggestions.length - 1
            : (current + (event.key === "ArrowDown" ? 1 : -1) + suggestions.length) %
              suggestions.length
          : -1,
      );
    }
    if (event.key === "Enter" && suggestionsOpen && suggestions.length) {
      event.preventDefault();
      const suggestion = suggestions[active < 0 ? 0 : active];
      if (suggestion) select(suggestion);
    }
  }
  return (
    <div
      className="location-autocomplete"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
          setActive(-1);
        }
      }}
    >
      <div className="directory-location-input">
        <MapPin size={16} aria-hidden="true" />
        <input
          ref={input}
          role="combobox"
          aria-label="City or neighborhood"
          aria-autocomplete="list"
          aria-expanded={suggestionsOpen}
          aria-controls={`${id}-options`}
          aria-activedescendant={suggestionsOpen && active >= 0 ? `${id}-${active}` : undefined}
          placeholder="Street or neighborhood in Winnipeg…"
          autoComplete="off"
          spellCheck={false}
          value={deviceLocationActive ? deviceLocationName : value}
          onKeyDown={onKeyDown}
          onFocus={(event) => {
            if (deviceLocationActive) event.currentTarget.select();
            else setOpen(true);
          }}
          onChange={(event) => {
            onChange(event.target.value);
            setOpen(true);
            setActive(-1);
          }}
        />
        {value && (
          <button
            type="button"
            aria-label="Clear area"
            onClick={() => {
              onChange("");
              setActive(-1);
              input.current?.focus();
              setOpen(true);
            }}
          >
            <X size={15} aria-hidden="true" />
          </button>
        )}
      </div>
      {suggestionsOpen && (
        <div className="location-suggestions">
          <ul
            id={`${id}-options`}
            role="listbox"
            aria-label="Winnipeg locations"
            aria-busy={loading}
          >
            {suggestions.map((item, index) => (
              <li
                key={item.id}
                id={`${id}-${index}`}
                role="option"
                aria-selected={active === index}
                onPointerDown={(event) => event.preventDefault()}
                onPointerMove={() => setActive(index)}
                onClick={() => select(item)}
              >
                <MapPin size={15} aria-hidden="true" />
                <span>
                  <strong>{item.name}</strong>
                  <small>
                    {item.kind === "city"
                      ? "Manitoba, Canada"
                      : `${item.kind === "street" ? "Street" : item.kind === "address" ? "Address" : "Neighborhood"} · Winnipeg`}
                  </small>
                </span>
              </li>
            ))}
          </ul>
          {!suggestions.length && (
            <p className="location-no-results" role="status">
              {loading
                ? "Finding addresses and neighborhoods…"
                : error
                  ? "Location suggestions are unavailable. Please try again."
                  : !canSearch
                    ? "Type a house number, street or neighborhood."
                    : "No matching locations in Winnipeg. Try a different street or neighborhood."}
            </p>
          )}
          <a
            className="location-attribution"
            href="https://data.winnipeg.ca/open-data-licence"
            target="_blank"
            rel="noreferrer"
          >
            Contains information licensed under the Open Government Licence – Winnipeg.
          </a>
        </div>
      )}
    </div>
  );
}
