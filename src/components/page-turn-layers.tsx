/** Lightweight surfaces for the curved paper back and its contact shadow. */
export function PageTurnLayers() {
  return (
    <div className="page-turn-layers" aria-hidden="true">
      <span className="page-turn-contact" />
      <span className="page-turn-fold" />
    </div>
  );
}
