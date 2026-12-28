"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { SequenceDiagram } from "./SequenceDiagram";

const KEY_STEP = 24;

// The support-reply sequence shown on the landing page.
// The viewport is a native scroll container holding a canvas that is larger
// than the viewport in every direction (viewport + 320px wide, + 240px tall).
// The dot grid lives on that canvas and the SVG is trimmed back to the
// viewport size and centred inside it, so recentring the canvas (scroll
// midpoint) shows the diagram centred with the grid surrounding it.
export function WorkflowSequenceDemo() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originLeft: number;
    originTop: number;
  } | null>(null);
  const [dragging, setDragging] = useState(false);

  const recenter = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    viewport.scrollLeft = Math.max(
      0,
      (viewport.scrollWidth - viewport.clientWidth) / 2,
    );
    viewport.scrollTop = Math.max(
      0,
      (viewport.scrollHeight - viewport.clientHeight) / 2,
    );
  }, []);

  useEffect(() => {
    recenter();
  }, [recenter]);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const viewport = viewportRef.current;
    if (!viewport) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originLeft: viewport.scrollLeft,
      originTop: viewport.scrollTop,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const viewport = viewportRef.current;
    if (!drag || !viewport || drag.pointerId !== event.pointerId) return;
    event.preventDefault();
    // Dragging the content right or down scrolls the canvas the other way,
    // and the browser clamps the values at the canvas edges.
    viewport.scrollLeft = drag.originLeft - (event.clientX - drag.startX);
    viewport.scrollTop = drag.originTop - (event.clientY - drag.startY);
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      viewport.scrollBy({ left: KEY_STEP, top: 0 });
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      viewport.scrollBy({ left: -KEY_STEP, top: 0 });
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      viewport.scrollBy({ left: 0, top: KEY_STEP });
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      viewport.scrollBy({ left: 0, top: -KEY_STEP });
    }
  };

  return (
    <div className="pg-seq overflow-hidden border border-[color:var(--seq-border)] bg-[color:var(--seq-bg)] text-[color:var(--seq-title)]">
      <div className="flex items-center justify-between gap-2 px-3 pb-2 pt-2.5 sm:gap-3 sm:px-4 sm:pb-3 sm:pt-4">
        <div className="min-w-0">
          <div className="font-pg-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[color:var(--seq-eyebrow)] sm:text-[11px] sm:tracking-[0.16em]">
            Workflow sequence
          </div>
          <div className="mt-0.5 font-pg text-[13px] font-semibold leading-tight sm:mt-1 sm:text-[18px]">
            Approval-gated support reply
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 px-2 py-1 font-pg-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-[color:var(--seq-badge-text)] sm:gap-2 sm:px-2.5 sm:py-1.5 sm:text-[10.5px] sm:tracking-[0.1em]">
          <span
            className="h-1.5 w-1.5 bg-[color:var(--seq-badge-dot)] sm:h-2 sm:w-2"
            aria-hidden="true"
          />
          Published · v1
        </span>
      </div>

      <div className="relative">
        <div
          ref={viewportRef}
          role="application"
          tabIndex={0}
          aria-label="Pannable workflow sequence canvas. Drag or use the arrow keys to move the grid left, right, up and down. Double-click to recenter."
          className={`relative h-[220px] touch-none select-none overflow-auto overscroll-contain bg-[color:var(--seq-bg)] outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-[-1px] focus-visible:outline-[#06b6d4] sm:h-[360px] xl:h-[400px] ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={() => {
            dragRef.current = null;
            setDragging(false);
          }}
          onKeyDown={onKeyDown}
          onDoubleClick={recenter}
        >
          <div className="flex h-[calc(100%_+_240px)] w-[calc(100%_+_320px)] items-center justify-center bg-[color:var(--seq-bg)] bg-[radial-gradient(var(--seq-dot)_1.25px,transparent_1.3px)] [background-size:20px_20px]">
            <SequenceDiagram className="pointer-events-none block h-[calc(100%_-_240px)] w-[calc(100%_-_320px)] shrink-0" />
          </div>
        </div>

        <span className="pointer-events-none absolute bottom-2 right-2 bg-[color:var(--seq-hint-bg)] px-1.5 py-0.5 font-pg-mono text-[9px] font-medium uppercase tracking-[0.06em] text-[color:var(--seq-hint-text)] sm:bottom-3 sm:right-3 sm:px-2 sm:py-1 sm:text-[10.5px] sm:tracking-[0.08em]">
          Drag to pan
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 py-2 sm:gap-x-4 sm:gap-y-2 sm:px-4 sm:py-3.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-pg text-[10px] leading-none text-[color:var(--seq-legend-text)] sm:gap-x-4 sm:gap-y-2 sm:text-[12px]">
          <span className="inline-flex items-center gap-1 sm:gap-2">
            <span
              className="h-1.5 w-1.5 bg-[color:var(--seq-stage-stroke)] sm:h-2 sm:w-2"
              aria-hidden="true"
            />{" "}
            Stage
          </span>
          <span className="inline-flex items-center gap-1 sm:gap-2">
            <span
              className="h-1.5 w-1.5 bg-[color:var(--seq-agent-text)] sm:h-2 sm:w-2"
              aria-hidden="true"
            />{" "}
            AI agent
          </span>
          <span className="inline-flex items-center gap-1 sm:gap-2">
            <span
              className="h-1.5 w-1.5 bg-[color:var(--seq-gate-text)] sm:h-2 sm:w-2"
              aria-hidden="true"
            />{" "}
            Human approval
          </span>
        </div>
        <span className="font-pg-mono text-[9px] uppercase tracking-[0.1em] text-[color:var(--seq-legend-muted)] sm:text-[10px] sm:tracking-[0.12em]">
          Example sequence
        </span>
      </div>
    </div>
  );
}
