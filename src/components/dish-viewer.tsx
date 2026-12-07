import { useEffect, useRef, useState } from "react";
import { Box, Camera, LoaderCircle, RotateCcw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Dish } from "@/lib/menu-data";

type ViewerElement = HTMLElement & {
  canActivateAR: boolean;
  activateAR: () => Promise<void>;
  loaded: boolean;
};
export function DishViewer({ dish }: { dish: Dish }) {
  const element = useRef<ViewerElement | null>(null);
  const [registered, setRegistered] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [arMessage, setArMessage] = useState("");
  const [supported, setSupported] = useState(false);
  const [guide, setGuide] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [starting, setStarting] = useState(false);
  useEffect(() => {
    let active = true;
    import("@google/model-viewer")
      .then(() => {
        if (active) setRegistered(true);
      })
      .catch(() => {
        if (active) setError("The viewer could not start. Please try again.");
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  useEffect(() => {
    const viewer = element.current;
    if (!viewer || !registered) return;
    setLoaded(false);
    setError("");
    setArMessage("");
    const onLoad = () => {
      setLoaded(true);
      setSupported(viewer.canActivateAR);
    };
    const onError = () =>
      setError("We could not load this 3D model. Check your connection and try again.");
    const onAr = (event: Event) => {
      const status = (event as CustomEvent<{ status: string }>).detail.status;
      setStarting(false);
      if (status === "failed")
        setArMessage(
          "The camera could not open. Check camera permissions in your browser, or continue in 3D.",
        );
      if (status === "session-started") {
        setGuide(false);
        setArMessage("");
      }
      if (status === "not-presenting") setGuide(false);
    };
    viewer.addEventListener("load", onLoad);
    viewer.addEventListener("error", onError);
    viewer.addEventListener("ar-status", onAr);
    if (viewer.loaded) onLoad();
    const timer = setTimeout(() => {
      if (!viewer.loaded) onError();
    }, 45000);
    return () => {
      clearTimeout(timer);
      viewer.removeEventListener("load", onLoad);
      viewer.removeEventListener("error", onError);
      viewer.removeEventListener("ar-status", onAr);
    };
  }, [registered, attempt]);
  async function startAR() {
    const viewer = element.current;
    if (!viewer || !viewer.canActivateAR) {
      setArMessage(
        "AR is unavailable on this device or browser. You can still explore the 3D model.",
      );
      return;
    }
    setStarting(true);
    setArMessage("");
    try {
      await viewer.activateAR();
      setGuide(false);
    } catch (cause) {
      setArMessage(
        cause instanceof DOMException && cause.name === "NotAllowedError"
          ? "Camera access is blocked. Allow access in your browser settings and try again."
          : "AR could not start. Try Safari on iPhone or Chrome on a compatible Android device.",
      );
    } finally {
      setStarting(false);
    }
  }
  if (!dish.modelGlb)
    return (
      <div className="rounded-md border border-border bg-muted px-6 py-8 text-center">
        <Box className="mx-auto mb-3 size-8 text-muted-foreground" strokeWidth={1.2} />
        <h3 className="font-medium">3D view is not available yet</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          This dish does not have a 3D model yet. Explore its photo and details instead.
        </p>
      </div>
    );
  return (
    <div className="space-y-4">
      <div className="viewer-surface" {...(loaded && !error ? { "data-scene-ready": true } : {})}>
        {registered && (
          <model-viewer
            key={attempt}
            ref={(node) => {
              element.current = node as ViewerElement | null;
            }}
            src={dish.modelGlb}
            {...(dish.modelUsdz ? { "ios-src": dish.modelUsdz } : {})}
            alt={`3D model of ${dish.name}`}
            ar
            ar-modes="webxr scene-viewer quick-look"
            ar-scale="fixed"
            scale={dish.modelScale ?? "1 1 1"}
            camera-controls
            shadow-intensity="1"
            exposure="1"
            touch-action="pan-y"
            interaction-prompt="none"
          >
            <span slot="ar-button" />
          </model-viewer>
        )}
        {!loaded && !error && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-muted text-muted-foreground"
            role="status"
          >
            <LoaderCircle className="size-6 animate-spin" />
            <span className="text-sm">Loading 3D model…</span>
          </div>
        )}
        {error && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-muted px-8 text-center"
            role="alert"
          >
            <p className="text-sm">{error}</p>
            <Button
              variant="subtle"
              onClick={() => {
                setRegistered(false);
                setError("");
                setAttempt((a) => a + 1);
              }}
            >
              <RotateCcw />
              Try again
            </Button>
          </div>
        )}
      </div>
      <p className="text-xs leading-5 text-muted-foreground">{dish.modelSizeLabel}</p>
      {loaded && !error && (
        <>
          <Button
            className="w-full"
            size="lg"
            onClick={() =>
              supported
                ? setGuide(true)
                : setArMessage(
                    "AR is unavailable on this device or browser. You can still rotate and zoom the 3D model.",
                  )
            }
          >
            <Camera />
            View on my table
          </Button>
          {!supported && (
            <p className="text-xs leading-5 text-muted-foreground">
              AR is unavailable on this device or browser. 3D view is still available.
            </p>
          )}
        </>
      )}
      {guide && (
        <div className="space-y-3 rounded-md border bg-accent p-4">
          <h3 className="flex items-center gap-2 text-sm font-medium text-primary">
            <ShieldCheck className="size-4" />
            Before opening your camera
          </h3>
          <p className="text-sm leading-6">
            Point at a flat, well-lit surface. Your browser or phone viewer may request camera
            access. This site does not upload camera images.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => void startAR()} disabled={starting}>
              {starting ? <LoaderCircle className="animate-spin" /> : <Camera />}Open camera
            </Button>
            <Button variant="ghost" onClick={() => setGuide(false)}>
              Cancel
            </Button>
          </div>
        </div>
      )}
      {arMessage && (
        <p className="rounded-md border p-4 text-sm leading-6" role="status">
          {arMessage}
        </p>
      )}
    </div>
  );
}
