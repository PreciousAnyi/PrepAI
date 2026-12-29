"use client";

import { indentWithTab } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { oneDark } from "@codemirror/theme-one-dark";
import { basicSetup, EditorView } from "codemirror";
import { keymap } from "@codemirror/view";
import { useEffect, useRef } from "react";

type Props = { initialCode: string; onChange: (code: string) => void; onRun: () => void };

export default function CodeEditor({ initialCode, onChange, onRun }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  // The editor is created once, so it reads the newest handlers from here.
  const latest = useRef({ initialCode, onChange, onRun });
  useEffect(() => {
    latest.current = { initialCode, onChange, onRun };
  });

  useEffect(() => {
    const view = new EditorView({
      parent: boxRef.current!,
      doc: latest.current.initialCode,
      extensions: [
        keymap.of([
          {
            key: "Mod-Enter",
            run: () => {
              latest.current.onRun();
              return true;
            },
          },
          indentWithTab,
        ]),
        basicSetup,
        javascript(),
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({
          "aria-label": "Your code. Press Escape, then Tab, to leave the editor.",
        }),
        EditorView.theme({
          "&": { height: "100%", backgroundColor: "var(--color-surface)" },
          ".cm-gutters": { backgroundColor: "var(--color-surface)" },
          ".cm-scroller": { fontFamily: "ui-monospace, Menlo, Consolas, monospace", lineHeight: "1.6" },
        }),
        oneDark, // After our theme, so our background wins.
        EditorView.updateListener.of((update) => {
          if (update.docChanged) latest.current.onChange(update.state.doc.toString());
        }),
      ],
    });
    return () => view.destroy();
  }, []);

  return <div ref={boxRef} className="h-full text-base md:text-[15px]" />;
}
