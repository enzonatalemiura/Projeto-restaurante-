import { useEffect, useRef, type ReactNode } from "react";

export function MenuShell({ children, variant }: { children: ReactNode; variant?: "red" }) {
  const shell = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const viewport = window.visualViewport;
    const resize = () =>
      shell.current?.style.setProperty(
        "--app-height",
        `${viewport?.height ?? window.innerHeight}px`,
      );
    resize();
    viewport?.addEventListener("resize", resize);
    window.addEventListener("resize", resize);
    return () => {
      viewport?.removeEventListener("resize", resize);
      window.removeEventListener("resize", resize);
    };
  }, []);
  return (
    <div className={`app-shell${variant === "red" ? " menu-home" : ""}`} ref={shell}>
      {variant === "red" && (
        <div className="menu-hardware" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
      )}
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div className="site-header" aria-hidden="true" />
      {children}
      <footer className="site-footer" aria-hidden={variant === "red" ? true : undefined}>
        {variant !== "red" && <span>Made for your appetite.</span>}
      </footer>
    </div>
  );
}
