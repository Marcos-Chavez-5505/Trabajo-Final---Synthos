"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";

type ActiveCursor = { value: string; query: string };

type Options = {
  query: string;
  value: string | undefined;
  enabledItems: readonly { value: string }[];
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
  liveCursorValue(cursor, options) ?? fallbackActive(options);

export function useActiveOption({ open, ...options }: Options & { open: boolean }) {
  const { query, value, enabledItems } = options;
  const [cursor, setCursor] = useState<ActiveCursor | null>(null);

  const live = liveCursorValue(cursor, options);
  if (cursor !== null && live === null) setCursor(null);
  const derived = live ?? fallbackActive(options);

  const [opened, setOpened] = useState(open);
  if (open && !opened) setOpened(true);
  const activeValue = opened ? derived : null;

  const latest = useRef({ open, query, value, enabledItems });
  useLayoutEffect(() => {
    latest.current = { open, query, value, enabledItems };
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
      const rows = options.enabledItems;
      const last = rows.length - 1;
      if (last < 0) {
        setCursor(null);
        return;
      }
      setCursor((current) => {
        const from = resolveActive(current, options);
        const at = rows.findIndex((item) => item.value === from);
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