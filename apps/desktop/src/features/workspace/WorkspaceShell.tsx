import { useCallback, useEffect, useRef, useState } from "react";
import { getHealth } from "../../lib/tauri";

type DragTarget = "left" | "right" | null;

const MIN_PANEL = 180;
const MAX_PANEL = 520;
const DEFAULT_LEFT = 260;
const DEFAULT_RIGHT = 320;

function clampWidth(value: number): number {
  return Math.min(MAX_PANEL, Math.max(MIN_PANEL, value));
}

export function WorkspaceShell() {
  const [leftWidth, setLeftWidth] = useState(DEFAULT_LEFT);
  const [rightWidth, setRightWidth] = useState(DEFAULT_RIGHT);
  const [dragging, setDragging] = useState<DragTarget>(null);
  const [healthLabel, setHealthLabel] = useState("Checking backend...");
  const dragRef = useRef<{ target: DragTarget; startX: number; startWidth: number } | null>(
    null,
  );

  useEffect(() => {
    let active = true;
    getHealth()
      .then((health) => {
        if (active) {
          setHealthLabel(`${health.status} · v${health.version}`);
        }
      })
      .catch(() => {
        if (active) {
          setHealthLabel("Frontend shell active (backend not connected)");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const onPointerMove = useCallback((event: PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    const delta = event.clientX - drag.startX;
    if (drag.target === "left") {
      setLeftWidth(clampWidth(drag.startWidth + delta));
    } else if (drag.target === "right") {
      setRightWidth(clampWidth(drag.startWidth - delta));
    }
  }, []);

  const stopDragging = useCallback(() => {
    dragRef.current = null;
    setDragging(null);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", stopDragging);
  }, [onPointerMove]);

  const startDragging = (target: Exclude<DragTarget, null>) => (event: React.PointerEvent) => {
    event.preventDefault();
    dragRef.current = {
      target,
      startX: event.clientX,
      startWidth: target === "left" ? leftWidth : rightWidth,
    };
    setDragging(target);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", stopDragging);
  };

  useEffect(() => {
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", stopDragging);
    };
  }, [onPointerMove, stopDragging]);

  return (
    <div className="app-shell">
      <header className="toolbar">
        <div className="toolbar__title">
          <span className="toolbar__name">Offline-First Document Studio</span>
          <span className="toolbar__meta">Local workspace bootstrap (M0)</span>
        </div>
        <div className="toolbar__actions">
          <span className="status-pill" aria-live="polite">
            {healthLabel}
          </span>
          <button type="button" disabled title="No document actions implemented in M0">
            New
          </button>
          <button type="button" disabled title="No document actions implemented in M0">
            Open
          </button>
        </div>
      </header>

      <main
        className="workspace"
        style={
          {
            "--left-width": `${leftWidth}px`,
            "--right-width": `${rightWidth}px`,
          } as React.CSSProperties
        }
      >
        <section className="panel" aria-label="Source and document tree panel">
          <div className="panel__header">Sources / Documents</div>
          <div className="panel__body">
            <p className="panel__placeholder">
              No project loaded. Document tree and source management will be implemented in later
              milestones.
            </p>
          </div>
        </section>

        <div
          className="splitter"
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize source panel"
          tabIndex={0}
          data-active={dragging === "left"}
          onPointerDown={startDragging("left")}
        />

        <section className="panel editor-canvas" aria-label="Editor canvas panel">
          <div className="panel__header">Editor</div>
          <div className="panel__body">
            <p className="panel__placeholder">
              The editor canvas is intentionally empty in M0. Markdown import/edit/export will be
              the first vertical slice.
            </p>
            <p className="panel__placeholder">
              Offline-first: local document workflows will not depend on network or AI providers.
            </p>
          </div>
        </section>

        <div
          className="splitter"
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize tools panel"
          tabIndex={0}
          data-active={dragging === "right"}
          onPointerDown={startDragging("right")}
        />

        <section className="panel" aria-label="AI and tools panel">
          <div className="panel__header">AI / Tools</div>
          <div className="panel__body">
            <p className="panel__placeholder">
              AI is optional and disabled by default. Provider configuration and job workflows will
              be added after core local document foundations.
            </p>
          </div>
        </section>
      </main>

      <footer className="statusbar">
        <span>Offline mode · No AI provider configured</span>
        <span className="statusbar__right">M0 bootstrap shell</span>
      </footer>
    </div>
  );
}
