"use client";

import { useEffect, useRef, useState } from "react";

const HOLD_MS = 2400;

/**
 * Cycles through words in place, sliding each one up. The box eases to each word's width so
 * the rest of the line doesn't jump. Pauses off screen, in background tabs and when motion is
 * reduced (html[data-fx="off"]). Screen readers get the first word only.
 */
export function RotatingWord({ words }: { words: string[] }) {
  const [index, setIndex] = useState(0);
  const [widths, setWidths] = useState<number[]>([]);
  const boxRef = useRef<HTMLSpanElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const measure = () => {
      const spans = measureRef.current?.children;
      if (spans) setWidths(Array.from(spans, (el) => (el as HTMLElement).offsetWidth));
    };
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    let visible = true;
    const observer = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    if (boxRef.current) observer.observe(boxRef.current);
    const timer = window.setInterval(() => {
      if (!visible || document.hidden || document.documentElement.dataset.fx === "off") return;
      setIndex((i) => (i + 1) % words.length);
    }, HOLD_MS);
    return () => {
      window.clearInterval(timer);
      observer.disconnect();
    };
  }, [words.length]);

  const width = widths[index];

  return (
    <span
      ref={boxRef}
      className="rotating-word relative inline-flex h-[1.12em] overflow-hidden align-bottom transition-[width] duration-500 ease-out-quint"
      style={width ? { width } : undefined}
    >
      <span className="sr-only">{words[0]}</span>
      {/* Sizes the box before the widths are measured, so the word shows without JavaScript too. */}
      {!width && (
        <span aria-hidden className="invisible whitespace-nowrap">
          {words[index]}
        </span>
      )}
      <span ref={measureRef} aria-hidden className="invisible absolute flex whitespace-nowrap">
        {words.map((word) => (
          <span key={word}>{word}</span>
        ))}
      </span>
      {words.map((word, i) => (
        <span
          key={word}
          aria-hidden
          data-state={i === index ? "in" : i === (index - 1 + words.length) % words.length ? "out" : "wait"}
          className="rotating-word-item absolute left-0 whitespace-nowrap"
        >
          {word}
        </span>
      ))}
    </span>
  );
}
