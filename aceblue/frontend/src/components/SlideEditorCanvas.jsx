import { useRef, useState, useCallback } from 'react';
import { Type, AlignLeft, Image as ImageIcon } from 'lucide-react';

const ELEMENT_ICONS = { title: Type, text: AlignLeft, image: ImageIcon };
const ELEMENT_LABELS = { title: 'Titre', text: 'Texte', image: 'Image' };

// Éditeur visuel : affiche la diapo en taille réduite avec ses éléments déplaçables.
// Le parent reçoit les positions mises à jour via onElementsChange.
export default function SlideEditorCanvas({ slide, onElementsChange }) {
  const containerRef = useRef(null);
  const [dragId, setDragId] = useState(null);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  // Référence toujours à jour vers les éléments courants, pour éviter de recalculer
  // sur un tableau "elements" potentiellement périmé capturé par une closure obsolète.
  const elementsRef = useRef(slide.elements);
  elementsRef.current = slide.elements;

  const computeNextPosition = useCallback((e) => {
    const container = containerRef.current;
    if (!container) return null;
    const rect = container.getBoundingClientRect();

    const rawX = e.clientX - rect.left - dragOffsetRef.current.x;
    const rawY = e.clientY - rect.top - dragOffsetRef.current.y;

    const xPct = Math.max(0, Math.min(95, (rawX / rect.width) * 100));
    const yPct = Math.max(0, Math.min(95, (rawY / rect.height) * 100));

    return { x: Math.round(xPct * 10) / 10, y: Math.round(yPct * 10) / 10 };
  }, []);

  const handlePointerDown = useCallback(
    (e, element) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const elX = (element.x / 100) * rect.width;
      const elY = (element.y / 100) * rect.height;
      dragOffsetRef.current = {
        x: e.clientX - rect.left - elX,
        y: e.clientY - rect.top - elY,
      };
      setDragId(element.id);
      // Important : la capture du pointeur se fait sur l'élément cible (e.currentTarget),
      // donc les listeners pointermove/pointerup doivent être attachés à CE MÊME élément
      // (voir onPointerMove/onPointerUp ci-dessous sur le bloc déplaçable), pas sur le
      // conteneur parent — sinon le navigateur ne renvoie plus les événements au parent
      // une fois la capture active, et le déplacement s'arrête de façon incohérente.
      e.currentTarget.setPointerCapture?.(e.pointerId);
    },
    []
  );

  const handlePointerMove = useCallback(
    (e, element) => {
      if (dragId !== element.id) return;
      const next = computeNextPosition(e);
      if (!next) return;

      const nextElements = elementsRef.current.map((el) =>
        el.id === element.id ? { ...el, x: next.x, y: next.y } : el
      );
      onElementsChange(nextElements);
    },
    [dragId, computeNextPosition, onElementsChange]
  );

  const handlePointerUp = useCallback((e, element) => {
    setDragId(null);
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  }, []);

  const handleResize = (elementId, deltaWidthPct) => {
    const nextElements = elementsRef.current.map((el) =>
      el.id === elementId ? { ...el, width: Math.max(10, Math.min(90, el.width + deltaWidthPct)) } : el
    );
    onElementsChange(nextElements);
  };

  return (
    <div>
      <div
        ref={containerRef}
        className="relative aspect-video w-full select-none overflow-hidden rounded-lg border border-white/10 bg-gradient-to-br from-[#070A14] to-[#04060B]"
      >
        <div className="pointer-events-none absolute inset-0 bg-radial-glow opacity-60" />

        {slide.elements.map((element) => {
          const Icon = ELEMENT_ICONS[element.type];
          const isImage = element.type === 'image';

          return (
            <div
              key={element.id}
              onPointerDown={(e) => handlePointerDown(e, element)}
              onPointerMove={(e) => handlePointerMove(e, element)}
              onPointerUp={(e) => handlePointerUp(e, element)}
              onPointerCancel={(e) => handlePointerUp(e, element)}
              style={{
                position: 'absolute',
                left: `${element.x}%`,
                top: `${element.y}%`,
                width: `${element.width}%`,
                touchAction: 'none',
                cursor: dragId === element.id ? 'grabbing' : 'grab',
              }}
              className={`group rounded-md border p-2 transition ${
                dragId === element.id
                  ? 'border-accent bg-accent/10'
                  : 'border-dashed border-white/20 bg-white/[0.03] hover:border-accent/40'
              }`}
            >
              <div className="mb-1 flex items-center justify-between text-[10px] font-semibold tracking-wide text-muted">
                <span className="flex items-center gap-1">
                  <Icon size={11} />
                  {ELEMENT_LABELS[element.type]}
                </span>
              </div>

              {element.type === 'title' && (
                <p className="truncate text-sm font-bold text-white">{slide.title || 'Titre de la diapo'}</p>
              )}
              {element.type === 'text' && (
                <p className="line-clamp-2 text-xs text-muted">{slide.text || 'Texte de la diapo...'}</p>
              )}
              {isImage && slide.imageUrl && (
                <img src={slide.imageUrl} alt="" className="h-12 w-full rounded object-cover" draggable={false} />
              )}

              <div className="mt-1 flex items-center justify-end gap-1 opacity-0 transition group-hover:opacity-100">
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => handleResize(element.id, -5)}
                  className="rounded bg-white/10 px-1.5 text-[10px] text-white/80 hover:bg-white/20"
                >
                  −
                </button>
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => handleResize(element.id, 5)}
                  className="rounded bg-white/10 px-1.5 text-[10px] text-white/80 hover:bg-white/20"
                >
                  +
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-[11px] text-muted">
        Glissez les blocs pour les repositionner. Utilisez +/− pour ajuster leur largeur. N'oubliez pas de
        cliquer sur <strong className="text-white/80">ENREGISTRER</strong> pour sauvegarder la mise en page.
      </p>
    </div>
  );
}
