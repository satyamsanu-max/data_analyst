"use client";
import { useEffect, useRef, useState } from "react";
import {
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completionKeymap,
} from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { cpp } from "@codemirror/lang-cpp";
import { java } from "@codemirror/lang-java";
import { python } from "@codemirror/lang-python";
import { bracketMatching, indentOnInput, indentUnit, syntaxHighlighting } from "@codemirror/language";
import {
  drawSelection,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from "@codemirror/view";
import { Check, Loader2, Play, RotateCcw } from "lucide-react";
import { LANGUAGES, type Language } from "@/lib/judge/types";
import { editorColors } from "../sql-editor";

const SYNTAX = { python, cpp, java };

type Props = {
  language: Language;
  /** What the editor opens with. Remount (by key) to load something else. */
  initial: string;
  onChange: (code: string) => void;
  onLanguage: (language: Language) => void;
  onRun: () => void;
  onSubmit: () => void;
  onReset: () => void;
  onStop: () => void;
  pending: boolean;
  /** Nothing written yet, so there is nothing to run. */
  untouched: boolean;
};

export function CodeEditor(props: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const current = useRef(props);
  current.current = props;
  const [asking, ask] = useState(false);

  useEffect(() => {
    const { initial, language } = current.current;
    const trigger = (submit: boolean) => {
      const p = current.current;
      if (!p.pending && !p.untouched) (submit ? p.onSubmit : p.onRun)();
      return true;
    };
    const view = new EditorView({
      doc: initial,
      parent: mount.current!,
      extensions: [
        lineNumbers(),
        history(),
        closeBrackets(),
        bracketMatching(),
        indentOnInput(),
        indentUnit.of("    "),
        highlightActiveLineGutter(),
        drawSelection(),
        highlightActiveLine(),
        EditorView.lineWrapping,
        SYNTAX[language](),
        autocompletion(),
        syntaxHighlighting(editorColors),
        EditorView.contentAttributes.of({
          "aria-label": "Your code. Press Escape then Tab to leave the editor.",
          spellcheck: "false",
          autocapitalize: "off",
          autocorrect: "off",
        }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) current.current.onChange(u.state.doc.toString());
        }),
        keymap.of([
          { key: "Mod-Enter", run: () => trigger(false) },
          { key: "Mod-Shift-Enter", run: () => trigger(true) },
          ...closeBracketsKeymap,
          ...completionKeymap,
          ...defaultKeymap,
          ...historyKeymap,
          indentWithTab,
        ]),
      ],
    });
    return () => view.destroy();
  }, []);

  const blocked = props.pending || props.untouched;
  const why = props.untouched ? "Write some code first" : undefined;
  return (
    <div className="sql-editor">
      <div className="flex min-h-12 items-center justify-between gap-2 border-b bg-card px-3 py-1.5">
        <div className="flex gap-1" role="group" aria-label="Language">
          {LANGUAGES.map((l) => (
            <button
              type="button"
              key={l.id}
              aria-pressed={l.id === props.language}
              disabled={props.pending}
              onClick={() => props.onLanguage(l.id)}
              className="rounded-md px-3 py-1.5 text-[13px] font-medium text-muted-foreground hover:text-foreground aria-pressed:bg-primary/10 aria-pressed:text-primary"
            >
              {l.label}
            </button>
          ))}
        </div>
        {asking ? (
          <span className="flex items-center gap-3 text-[13px]">
            Clear your code?
            <button
              type="button"
              className="font-medium text-hard"
              onClick={() => {
                ask(false);
                props.onReset();
              }}
            >
              Clear
            </button>
            <button type="button" className="text-muted-foreground" onClick={() => ask(false)}>
              Keep
            </button>
          </span>
        ) : (
          <button
            type="button"
            className="icon-btn !size-8"
            aria-label="Start again from the empty method"
            title="Start again from the empty method"
            disabled={blocked}
            onClick={() => ask(true)}
          >
            <RotateCcw size={15} />
          </button>
        )}
      </div>
      <div ref={mount} className="code-mount code-tall" />
      <div className="flex flex-wrap items-center justify-end gap-2 border-t bg-card px-3 py-2.5">
        {props.pending ? (
          <span role="status" className="mr-auto flex items-center gap-2 text-[13px] text-muted-foreground">
            <Loader2 className="animate-spin" size={16} />
            Running your code
            <button
              type="button"
              className="font-medium text-foreground hover:text-primary"
              onClick={props.onStop}
            >
              Stop
            </button>
          </span>
        ) : (
          <span className="mr-auto hidden text-xs text-muted-foreground md:block">
            Ctrl / ⌘ + Enter to run
          </span>
        )}
        <button
          type="button"
          className="cta subtle"
          disabled={blocked}
          onClick={props.onRun}
          title={why ?? "Try the examples"}
        >
          <Play size={14} />
          Run
        </button>
        <button
          type="button"
          className="cta"
          disabled={blocked}
          onClick={props.onSubmit}
          title={why ?? "Check every test (Ctrl / ⌘ + Shift + Enter)"}
        >
          <Check size={16} />
          Submit
        </button>
      </div>
    </div>
  );
}
