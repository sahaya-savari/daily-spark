import React, { useState, useMemo } from "react";
import { useNotesStore, noteActions } from "@/lib/habits/notes";
import { type StandaloneNote } from "@/lib/habits/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Search, Pin, Plus, Trash2, Edit3, X, FileText } from "lucide-react";
import FolderFloat from "@/components/ui/FolderFloat";
import { toast } from "sonner";

const NOTE_PROMPTS = ["Daily reflection", "Morning gratitude", "Workout and energy", "Evening wind down"];

export function NotesView({ createRequest = 0 }: { createRequest?: number }) {
  const { notes } = useNotesStore();
  const [search, setSearch] = useState("");
  const [editingNote, setEditingNote] = useState<StandaloneNote | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [color, setColor] = useState<string | undefined>(undefined);
  const [showVisualBrowser, setShowVisualBrowser] = useState(false);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? notes.filter(
          (n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q),
        )
      : notes;

    // Pinned notes come first, then sorted by updatedAt desc
    return [...list].sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [notes, search]);

  const handleStartCreate = () => {
    setTitle("");
    setContent("");
    setColor(undefined);
    setIsCreating(true);
    setEditingNote(null);
  };

  React.useEffect(() => {
    if (createRequest > 0) handleStartCreate();
  }, [createRequest]);

  const handleSave = () => {
    if (editingNote) {
      noteActions.updateNote(editingNote.id, {
        title: title.trim() || "Untitled Note",
        content,
        color,
      });
      setEditingNote(null);
      toast.success("Note updated");
    } else if (isCreating) {
      noteActions.addNote({
        title: title.trim() || "Untitled Note",
        content,
        color,
      });
      setIsCreating(false);
      toast.success("Note created");
    }
  };

  const handleStartEdit = (note: StandaloneNote) => {
    setEditingNote(note);
    setTitle(note.title);
    setContent(note.content);
    setColor(note.color);
    setIsCreating(false);
  };

  return (
    <div className="min-w-0 space-y-4">
      {/* Search and New Note Button */}
      <div className="flex min-w-0 items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes..."
            aria-label="Search notes"
            className="notes-search-input pl-9 bg-surface-1 border-border text-foreground"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="notes-action absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label="Clear note search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <Button size="sm" onClick={handleStartCreate} className="notes-new-button gap-1.5 shrink-0">
          <Plus className="h-4 w-4" />
          <span>New Note</span>
        </Button>
      </div>

      {notes.length === 0 && !isCreating && !search.trim() && (
        <details className="rounded-xl border border-border px-3 py-1">
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">Note prompts</summary>
          <div className="flex flex-wrap gap-2 pb-2">
            {NOTE_PROMPTS.map((prompt) => (
              <Button key={prompt} type="button" variant="outline" className="min-h-11"
                onClick={() => {
                  handleStartCreate();
                  setTitle(prompt);
                }}>
                {prompt}
              </Button>
            ))}
          </div>
        </details>
      )}

      {!isCreating && !editingNote && !search.trim() && (
        <details className="rounded-xl border border-border px-3 py-1" open={showVisualBrowser}
          onToggle={(event) => setShowVisualBrowser(event.currentTarget.open)}>
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">Visual note browser</summary>
          {showVisualBrowser && (
            <div className="flex justify-center py-3">
              <FolderFloat
                items={notes.length
                  ? notes.slice(0, 8).map((note) => ({ label: note.title, value: note.id }))
                  : NOTE_PROMPTS.map((prompt) => ({ label: prompt, value: prompt }))}
                label="Notes"
                sublabel={notes.length ? `${notes.length} notes` : "Choose a prompt"}
                trigger="click"
                physics
                drift={0.35}
                width={180}
                height={115}
                spread={150}
                lift={24}
                folderColor="var(--surface-2)"
                frontColor="var(--surface)"
                paperColor="var(--ember)"
                itemColor="var(--surface-2)"
                itemTextColor="var(--foreground)"
                labelColor="var(--foreground)"
                onSelect={(value) => {
                  setShowVisualBrowser(false);
                  const note = notes.find((item) => item.id === value);
                  if (note) handleStartEdit(note);
                  else if (notes.length === 0) {
                    handleStartCreate();
                    setTitle(value);
                  }
                }}
              />
            </div>
          )}
        </details>
      )}

      {/* Editor Card (Creating or Editing) */}
      {(isCreating || editingNote) && (
        <div className="spark-panel p-4 rounded-xl bg-surface-2 border border-border space-y-3 animate-in fade-in">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-foreground">
              {editingNote ? "Edit Note" : "New Note"}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsCreating(false);
                setEditingNote(null);
              }}
              className="notes-action text-muted-foreground hover:text-foreground"
              aria-label="Close note editor"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <Input
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-surface-1 font-medium"
          />

          <Textarea
            placeholder="Write your reflection, thoughts, or log here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={5}
            className="bg-surface-1 text-sm resize-none"
          />

          <div className="flex justify-end gap-2 pt-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsCreating(false);
                setEditingNote(null);
              }}
            >
              Cancel
            </Button>
            <Button size="sm" onClick={handleSave}>
              Save Note
            </Button>
          </div>
        </div>
      )}

      {/* Notes Grid / List */}
      {filteredNotes.length === 0 ? (
        <div className="py-12 text-center text-muted-foreground">
          <FileText className="h-8 w-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm">No notes found.</p>
          <p className="text-xs mt-1">Capture reflections, thoughts, or daily logs here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filteredNotes.map((note) => (
            <div
              key={note.id}
              className="spark-panel min-w-0 p-3.5 rounded-xl bg-surface-1 border border-border/70 hover:border-border transition-all flex flex-col justify-between group"
            >
              <div className="min-w-0">
                <div className="mb-1.5 flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-2">
                  <h4 className="min-w-0 break-words font-semibold text-foreground text-sm [overflow-wrap:anywhere]">
                    {note.title}
                  </h4>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => noteActions.pinNote(note.id)}
                      className={`notes-action rounded hover:bg-surface-2 transition-colors ${
                        note.pinned ? "text-primary" : "text-muted-foreground/60 hover:text-foreground"
                      }`}
                      title={note.pinned ? "Unpin Note" : "Pin Note"}
                      aria-label={note.pinned ? "Unpin note" : "Pin note"}
                    >
                      <Pin className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartEdit(note)}
                      className="notes-action rounded text-muted-foreground/60 hover:text-foreground hover:bg-surface-2 transition-colors"
                      title="Edit Note"
                      aria-label="Edit note"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => noteActions.deleteNote(note.id)}
                      className="notes-action rounded text-muted-foreground/60 hover:text-destructive hover:bg-surface-2 transition-colors"
                      title="Delete Note"
                      aria-label="Delete note"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-muted-foreground line-clamp-3 whitespace-pre-wrap leading-relaxed">
                  {note.content || <span className="italic opacity-60">No content</span>}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-border/40 flex items-center justify-between text-[10px] text-muted-foreground">
                <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
                {note.pinned && <span className="text-primary font-medium">Pinned</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
