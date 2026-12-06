"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";

type ActiveCursor = { value: string; query: string };

type OptionRow = {
  value: string;
  ref?: { current: HTMLElement | null };
};

const byDomOrder = (a: OptionRow, b: OptionRow) => {
  const nodeA = a.ref?.current;
  const nodeB = b.ref?.current;
  if (!nodeA || !nodeB || nodeA === nodeB) return 0;
  return nodeA.compareDocumentPosition(nodeB) & Node.DOCUMENT_POSITION_FOLLOWING
    ? -1
    : 1;
};

type Options = {
  query: string;
  value: string | undefined;
  enabledItems: readonly OptionRow[];
  /** Sin cursor, ¿la lista resalta sola la selección/primera coincidencia? */
  autoActive: boolean;
};

const isEnabled = (
  enabledItems: Options["enabledItems"],
  candidate: string | undefined,
): candidate is string =>
  candidate !== undefined && enabledItems.some((i) => i.value === candidate);

function liveCursorValue(cursor: ActiveCursor | null, options: Options) {
  if (cursor === null || cursor.query !== options.query) return null;
  return isEnabled(options.enabledItems, cursor.value) ? cursor.value : null;
}

/**
 * Where the highlight sits with no live cursor: the selection if it can be
 * selected, then the option that matches the query exactly (so typing "Pop"
 * highlights "Pop" and not the first partial match like "PopRock"), and
 * otherwise the first option that can be selected.
 */
function fallbackActive({ value, enabledItems, query }: Options) {
  if (isEnabled(enabledItems, value)) return value;

  const needle = query.trim().toLocaleLowerCase();
  if (needle) {
    const exact = enabledItems.find(
      (item) => item.value.toLocaleLowerCase() === needle,
    );
    if (exact) return exact.value;
  }

  return enabledItems[0]?.value ?? null;
}

const resolveActive = (cursor: ActiveCursor | null, options: Options) =>
  liveCursorValue(cursor, options) ??
  (options.autoActive ? fallbackActive(options) : null);

export function useActiveOption({ open, ...options }: Options & { open: boolean }) {
  const { query, value, enabledItems, autoActive } = options;
  const [cursor, setCursor] = useState<ActiveCursor | null>(null);

  const live = liveCursorValue(cursor, options);
  if (cursor !== null && live === null) setCursor(null);
  const derived = resolveActive(cursor, options);

  const [opened, setOpened] = useState(open);
  if (open && !opened) setOpened(true);
  const activeValue = opened ? derived : null;

  const latest = useRef({ open, query, value, enabledItems, autoActive });
  useLayoutEffect(() => {
    latest.current = { open, query, value, enabledItems, autoActive };
  });

  const setActiveValue = useCallback((next: string | null) => {
    setCursor(
      next === null ? null : { value: next, query: latest.current.query },
    );
  }, []);

  const moveActive = useCallback(
    (direction: 1 | -1 | "first" | "last") => {
      const options = latest.current;
      if (!options.open) return;
      const rows = [...options.enabledItems].sort(byDomOrder);
      const last = rows.length - 1;
      if (last < 0) {
        setCursor(null);
        return;
      }
      setCursor((current) => {
        const from = resolveActive(current, options);
        const at = rows.findIndex((item) => item.value === from);

        // Sin autoActive, subir por encima del primero quita la selección en
        // vez de saltar al último elemento.
        if (!options.autoActive && direction === -1 && at <= 0) return null;

        const index =
          direction === "first"
            ? 0
            : direction === "last"
              ? last
              : at === -1
                ? direction === 1
                  ? 0
                  : last
                : (at + direction + rows.length) % rows.length;
        return { value: rows[index].value, query: options.query };
      });
    },
    [],
  );

  return { activeValue, setActiveValue, moveActive };
}