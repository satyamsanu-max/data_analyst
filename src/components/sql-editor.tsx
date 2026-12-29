"use client";
import { useEffect, useRef, type MutableRefObject } from "react";
import {
  EditorView,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
  drawSelection,
  highlightActiveLine,
} from "@codemirror/view";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import {
  autocompletion,
  completionKeymap,
  closeBrackets,
  closeBracketsKeymap,
} from "@codemirror/autocomplete";
import { bracketMatching, HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags } from "@lezer/highlight";
import { PostgreSQL, SQLite, sql } from "@codemirror/lang-sql";
import { Code2, Keyboard, Play, Check, RotateCcw, Loader2 } from "lucide-react";

export type InsertColumn = (text: string) => void;
type Props = {
  dialect: "SQLite" | "PostgreSQL";
  initial: string;
  draftKey?: string;
  onChange: (value: string) => void;
  onRun: () => void;
  onSubmit: () => void;
  pending: boolean;
  empty: boolean;
  insertRef?: MutableRefObject<InsertColumn | null>;
  schema?: Record<string, string[]>;
};
export const editorColors = HighlightStyle.define([
  { tag: [tags.keyword, tags.operatorKeyword], color: "hsl(var(--primary))", fontWeight: "550" },
  { tag: tags.comment, color: "hsl(var(--muted-foreground))", fontStyle: "italic" },
  { tag: [tags.number, tags.bool], color: "hsl(var(--medium))" },
  { tag: tags.string, color: "hsl(var(--easy))" },
]);

/** CodeMirror owns the document. Parent rerenders must not reset selection or undo. */
export function SqlEditor(props: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const current = useRef(props);
  const editor = useRef<EditorView | null>(null);
  current.current = props;
  useEffect(() => {
    const { initial, dialect, insertRef, schema } = current.current;
    let doc = initial;
    if (current.current.draftKey) {
      try {
        doc = sessionStorage.getItem(current.current.draftKey) ?? initial;
      } catch {
        /* Storage may be disabled. */
      }
      if (doc !== initial) current.current.onChange(doc);
    }
    const trigger = (submit: boolean) => {
      const p = current.current;
      if (!p.pending && !p.empty) (submit ? p.onSubmit : p.onRun)();
      return true;
    };
    const view = new EditorView({
      doc,
      parent: mount.current!,
      extensions: [
        lineNumbers(),
        history(),
        closeBrackets(),
        bracketMatching(),
        highlightActiveLineGutter(),
        drawSelection(),
        highlightActiveLine(),
        EditorView.lineWrapping,
        sql({ dialect: dialect === "SQLite" ? SQLite : PostgreSQL, schema, upperCaseKeywords: true }),
        autocompletion({ activateOnTyping: true }),
        syntaxHighlighting(editorColors),
        EditorView.contentAttributes.of({
          "aria-label": "SQL query",
          spellcheck: "false",
          autocapitalize: "off",
          autocorrect: "off",
        }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) current.current.onChange(update.state.doc.toString());
        }),
        keymap.of([
          { key: "Mod-Enter", run: () => trigger(false) },
          { key: "Mod-Shift-Enter", run: () => trigger(true) },
          ...closeBracketsKeymap,
          ...completionKeymap,
          ...defaultKeymap,
          ...historyKeymap,
        ]),
      ],
    });
    editor.current = view;
    if (insertRef)
      insertRef.current = (text) => {
        view.dispatch(view.state.replaceSelection(text));
        view.focus();
      };
    return () => {
      if (insertRef) insertRef.current = null;
      editor.current = null;
      view.destroy();
    };
  }, []);
  return (
    <div className="sql-editor">
      <div className="flex h-11 items-center justify-between border-b bg-card px-4 text-[13px]">
        <span className="flex items-center gap-2 font-medium">
          <Code2 size={17} className="text-primary" />
          {props.dialect}
        </span>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-2 text-xs text-muted-foreground md:flex">
            <Keyboard size={15} />
            Ctrl / ⌘ + Enter to run
          </span>
          <button
            className="icon-btn !size-8"
            aria-label="Clear query"
            title="Clear query (undo with Ctrl or ⌘ + Z)"
            disabled={props.empty || props.pending}
            onClick={() => {
              const view = editor.current;
              if (view) {
                view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: "" } });
                view.focus();
              }
            }}
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>
      <div ref={mount} className="code-mount" />
      <div className="flex flex-wrap items-center justify-end gap-2 border-t bg-card px-3 py-2.5">
        {props.pending && (
          <span role="status" className="mr-auto flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="animate-spin" size={16} />
            Running…
          </span>
        )}
        <button
          className="cta subtle"
          disabled={props.pending || props.empty}
          onClick={props.onRun}
          title="Run (Ctrl / ⌘ + Enter)"
        >
          <Play size={14} />
          Run
        </button>
        <button
          className="cta"
          disabled={props.pending || props.empty}
          onClick={props.onSubmit}
          title="Submit (Ctrl / ⌘ + Shift + Enter)"
        >
          <Check size={16} />
          Submit
        </button>
      </div>
    </div>
  );
}
