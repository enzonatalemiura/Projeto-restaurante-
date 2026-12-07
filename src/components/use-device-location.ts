import { useEffect, useRef, useState } from "react";
import { fetchLocationName } from "@/lib/location-name";
import type { Coordinates } from "@/lib/restaurant-location";

export function useDeviceLocation() {
  const [position, setPosition] = useState<(Coordinates & { accuracy?: number }) | null>(null);
  const [locationName, setLocationName] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const requestId = useRef(0);
  const watchdog = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  function stopTimer() {
    clearTimeout(watchdog.current);
    watchdog.current = undefined;
  }
  useEffect(
    () => () => {
      requestId.current += 1;
      clearTimeout(watchdog.current);
    },
    [],
  );

  useEffect(() => {
    if (!position) {
      setLocationName("");
      return;
    }
    const controller = new AbortController();
    const fallback = `${position.latitude.toFixed(4)}, ${position.longitude.toFixed(4)}`;
    setLocationName("Finding your area…");
    const timeout = setTimeout(() => {
      controller.abort();
      setLocationName(fallback);
    }, 7000);
    void fetchLocationName(position, controller.signal)
      .then((name) => {
        if (!controller.signal.aborted) setLocationName(name ?? fallback);
      })
      .catch(() => {
        if (!controller.signal.aborted) setLocationName(fallback);
      })
      .finally(() => clearTimeout(timeout));
    return () => {
      controller.abort();
      clearTimeout(timeout);
    };
  }, [position]);

  function clear() {
    requestId.current += 1;
    stopTimer();
    setPosition(null);
    setLocationName("");
    setPending(false);
    setError("");
  }

  function request() {
    const id = ++requestId.current;
    setPosition(null);
    setLocationName("");
    stopTimer();
    setError("");
    setPending(false);
    if (window.isSecureContext === false) {
      setError(
        "Device location needs HTTPS or localhost. Open the secure site, or choose a Winnipeg neighborhood below.",
      );
      return;
    }
    if (!navigator.geolocation) {
      setError("This browser cannot provide a location. Choose a Winnipeg neighborhood below.");
      return;
    }
    setPending(true);
    const fail = (message: string) => {
      if (id !== requestId.current) return;
      stopTimer();
      requestId.current += 1;
      setPending(false);
      setError(message);
    };
    watchdog.current = setTimeout(
      () => fail("Location timed out. Try again or choose a Winnipeg neighborhood below."),
      21000,
    );
    const locate = (retry: boolean) => {
      if (id !== requestId.current) return;
      try {
        navigator.geolocation.getCurrentPosition(
          ({ coords }) => {
            if (id !== requestId.current) return;
            if (
              !Number.isFinite(coords.latitude) ||
              !Number.isFinite(coords.longitude) ||
              Math.abs(coords.latitude) > 90 ||
              Math.abs(coords.longitude) > 180
            ) {
              fail("Could not read your location. Choose a Winnipeg neighborhood below.");
              return;
            }
            stopTimer();
            setPosition({
              latitude: coords.latitude,
              longitude: coords.longitude,
              ...(Number.isFinite(coords.accuracy) ? { accuracy: coords.accuracy } : {}),
            });
            setPending(false);
          },
          ({ code }) => {
            if (id !== requestId.current) return;
            if (code !== 1 && !retry) {
              locate(true);
              return;
            }
            fail(
              code === 1
                ? "Location permission was denied. Allow location for this site in your browser settings, then try again. You can also choose a Winnipeg neighborhood below."
                : code === 3
                  ? "Location timed out. Try again or choose a Winnipeg neighborhood below."
                  : "Your device could not provide a location. Check browser and device Location Services, or choose a Winnipeg neighborhood below.",
            );
          },
          {
            enableHighAccuracy: true,
            timeout: retry ? 8000 : 12000,
            maximumAge: 0,
          },
        );
      } catch {
        fail(
          "Location is blocked in this browser or preview. Open the site directly, or choose a Winnipeg neighborhood below.",
        );
      }
    };
    locate(false);
  }
  return { position, locationName, pending, error, request, clear };
}
