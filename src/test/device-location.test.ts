import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { fetchLocationName } from "@/lib/location-name";
import { useDeviceLocation } from "@/components/use-device-location";

vi.mock("@/lib/location-name", () => ({
  fetchLocationName: vi.fn().mockResolvedValue("Downtown, Winnipeg"),
}));

const originalGeolocation = Object.getOwnPropertyDescriptor(navigator, "geolocation");
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  if (originalGeolocation) Object.defineProperty(navigator, "geolocation", originalGeolocation);
  else Reflect.deleteProperty(navigator, "geolocation");
});
function geolocation(getCurrentPosition: Geolocation["getCurrentPosition"]) {
  Object.defineProperty(navigator, "geolocation", {
    configurable: true,
    value: { getCurrentPosition },
  });
}
it("uses fresh high-accuracy GPS and retries a failed request", () => {
  let attempts = 0;
  const locate = vi.fn<Geolocation["getCurrentPosition"]>((success, fail) => {
    if (++attempts === 1) fail?.({ code: 3 } as GeolocationPositionError);
    else success({ coords: { latitude: 49.89, longitude: -97.14 } } as GeolocationPosition);
  });
  geolocation(locate);
  const { result } = renderHook(useDeviceLocation);
  act(() => result.current.request());
  expect(locate).toHaveBeenCalledTimes(2);
  expect(locate.mock.calls[0]?.[2]).toMatchObject({ enableHighAccuracy: true, maximumAge: 0 });
  expect(result.current.position).toEqual({ latitude: 49.89, longitude: -97.14 });
  expect(result.current.pending).toBe(false);
});
it("explains HTTPS requirements without attempting a blocked request", () => {
  vi.stubGlobal("isSecureContext", false);
  const locate = vi.fn();
  geolocation(locate);
  const { result } = renderHook(useDeviceLocation);
  act(() => result.current.request());
  expect(result.current.error).toContain("HTTPS or localhost");
  expect(result.current.pending).toBe(false);
  expect(locate).not.toHaveBeenCalled();
});
it("stops an unresponsive location request and ignores a late reply", () => {
  vi.useFakeTimers();
  let finish: PositionCallback | undefined;
  geolocation((success) => {
    finish = success;
  });
  const { result } = renderHook(useDeviceLocation);
  act(() => result.current.request());
  expect(result.current.pending).toBe(true);
  act(() => vi.advanceTimersByTime(21001));
  expect(result.current.pending).toBe(false);
  expect(result.current.error).toContain("timed out");
  act(() => finish?.({ coords: { latitude: 49.89, longitude: -97.14 } } as GeolocationPosition));
  expect(result.current.position).toBeNull();
});

it("resolves the detected coordinates to a neighborhood name", async () => {
  geolocation((success) =>
    success({ coords: { latitude: 49.89, longitude: -97.14 } } as GeolocationPosition),
  );
  const { result } = renderHook(useDeviceLocation);
  act(() => result.current.request());
  await waitFor(() => expect(result.current.locationName).toBe("Downtown, Winnipeg"));
  expect(fetchLocationName).toHaveBeenCalledWith(
    { latitude: 49.89, longitude: -97.14 },
    expect.any(AbortSignal),
  );
});
it("does not restore a detected name after switching to manual search", async () => {
  let finish: ((name: string) => void) | undefined;
  vi.mocked(fetchLocationName).mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  geolocation((success) =>
    success({ coords: { latitude: 49.89, longitude: -97.14 } } as GeolocationPosition),
  );
  const { result } = renderHook(useDeviceLocation);
  act(() => result.current.request());
  act(() => result.current.clear());
  await act(async () => finish?.("Downtown, Winnipeg"));
  expect(result.current.locationName).toBe("");
  expect(result.current.position).toBeNull();
});
it("keeps actual coordinates when a neighborhood name is unavailable", async () => {
  vi.mocked(fetchLocationName).mockRejectedValueOnce(new Error("Offline"));
  geolocation((success) =>
    success({ coords: { latitude: 49.89, longitude: -97.14 } } as GeolocationPosition),
  );
  const { result } = renderHook(useDeviceLocation);
  act(() => result.current.request());
  await waitFor(() => expect(result.current.locationName).toBe("49.8900, -97.1400"));
  expect(result.current.position).not.toBeNull();
});
