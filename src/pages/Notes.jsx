import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  File,
  FileText,
  Filter,
  Folder,
  Heading1,
  Heading2,
  Italic,
  Link,
  List,
  ListOrdered,
  Pin,
  Plus,
  Quote,
  Share2,
  Star,
  Trash2,
  Underline,
} from "lucide-react";
import SearchInput from "../components/common/SearchInput";
import Select from "../components/common/Select";

const seedNotes = [
  {
    id: 1,
    title: "New Note",
    body: "Hoistingstrict...",
    date: "24 Feb",
    pinned: false,
    starred: false,
  },
  {
    id: 2,
    title: "New Note",
    body: "Css CombinatorsCss pseudo-...",
    date: "14 Feb",
    pinned: false,
    starred: false,
  },
];

const todayLabel = () =>
  new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
const timestamp = () =>
  new Date()
    .toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
    .replace(",", "");

export default function Notes() {
  const [notes, setNotes] = useState(seedNotes);
  const [activeId, setActiveId] = useState(null);
  const [query, setQuery] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const activeNote = notes.find((note) => note.id === activeId);
  const filteredNotes = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return notes;
    return notes.filter((note) =>
      `${note.title} ${note.body}`.toLowerCase().includes(search),
    );
  }, [notes, query]);

  const createNote = () => {
    const note = {
      id: Date.now(),
      title: "New Note",
      body: "",
      date: todayLabel(),
      pinned: false,
      starred: false,
    };
    setNotes((current) => [note, ...current]);
    setActiveId(note.id);
  };

  const updateActive = (key, value) => {
    setNotes((current) =>
      current.map((note) =>
        note.id === activeId ? { ...note, [key]: value } : note,
      ),
    );
  };

  const deleteNote = (id) => {
    setNotes((current) => current.filter((note) => note.id !== id));
    if (activeId === id) setActiveId(null);
    setDeleteId(null);
  };

  useEffect(() => {
    if (deleteId != null) document.body.classList.add("modal-open");
    else document.body.classList.remove("modal-open");
    return () => document.body.classList.remove("modal-open");
  }, [deleteId]);

  return (
    <div className="py-5">
      <div className="grid h-[calc(100vh-8.5rem)] grid-cols-1 gap-4 xl:grid-cols-[minmax(280px,360px)_minmax(0,1fr)]">
        <div className="flex overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex w-12 shrink-0 flex-col items-center gap-2 border-r border-slate-200 py-3 text-slate-500 sm:w-14 sm:gap-3 sm:py-4">
            <button className="rounded-lg bg-[#00b4d8] p-2.5 text-white">
              <FileText size={18} />
            </button>
            <button className="rounded-lg p-2 hover:bg-slate-50">
              <Share2 size={18} />
            </button>
            <button className="rounded-lg p-2 hover:bg-slate-50">
              <Pin size={18} />
            </button>
            <button className="rounded-lg p-2 hover:bg-slate-50">
              <Star size={18} />
            </button>
            <button className="rounded-lg p-2 hover:bg-slate-50">
              <Folder size={18} />
            </button>
          </div>

          <div className="flex min-w-0 flex-1 flex-col">
            <div className="border-b border-slate-200 p-3">
              <div className="mb-2 flex items-center justify-between gap-3">
                <h1 className="text-sm font-bold text-slate-900">My Notes</h1>
                <button
                  onClick={createNote}
                  className="flex h-8 items-center gap-1.5 rounded-lg bg-[#00b4d8] px-3 text-xs font-semibold text-white hover:bg-[#0077b6] transition-colors"
                >
                  <Plus size={14} /> New
                </button>
              </div>
              <div className="flex gap-2">
                <SearchInput
                  value={query}
                  onChange={setQuery}
                  className="h-8 min-w-0 flex-1 shadow-none"
                />
                <button className="h-8 rounded-lg border border-slate-200 px-2.5 text-slate-700 hover:bg-slate-50">
                  <Filter size={15} />
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-1.5 sm:p-2">
              {filteredNotes.map((note) => (
                <div
                  key={note.id}
                  onClick={() => setActiveId(note.id)}
                  className={`mb-1 cursor-pointer rounded-lg border px-2 py-2 transition sm:p-2.5 ${
                    activeId === note.id
                      ? "border-[#00b4d8]/40 bg-[#00b4d8]/5"
                      : "border-transparent hover:bg-slate-50"
                  }`}
                >
                  <div className="flex justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate text-xs font-semibold text-slate-900">
                        {note.title}
                      </h2>
                      {note.body && (
                        <p className="mt-0.5 truncate text-[11px] text-slate-500">
                          {note.body}
                        </p>
                      )}
                      <p className="mt-2 text-[10px] text-slate-400">
                        {note.date}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 text-slate-400">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setNotes((c) =>
                            c.map((n) =>
                              n.id === note.id
                                ? { ...n, pinned: !n.pinned }
                                : n,
                            ),
                          );
                        }}
                        className={`hover:text-[#00b4d8] ${note.pinned ? "text-[#00b4d8]" : ""}`}
                      >
                        <Pin size={13} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setNotes((c) =>
                            c.map((n) =>
                              n.id === note.id
                                ? { ...n, starred: !n.starred }
                                : n,
                            ),
                          );
                        }}
                        className={`hover:text-amber-400 ${note.starred ? "text-amber-400" : ""}`}
                      >
                        <Star size={13} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteId(note.id);
                        }}
                        className="hover:text-red-500"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          {!activeNote ? (
            <div className="flex h-full min-h-[520px] flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#00b4d8]/10 mb-4">
                <File size={26} className="text-[#00b4d8]" />
              </div>
              <h2 className="text-xl font-semibold text-slate-900">
                Select a note
              </h2>
              <p className="mt-2 text-slate-500">
                Choose a note from the list or create a new one
              </p>
              <button
                onClick={createNote}
                className="mt-6 flex h-11 items-center gap-2 rounded-xl bg-[#00b4d8] px-6 font-semibold text-white hover:bg-[#0077b6] transition-colors"
              >
                <Plus size={18} /> New Note
              </button>
            </div>
          ) : (
            <div className="flex h-full min-h-[620px] flex-col">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
                <div className="flex items-center gap-5 text-slate-600">
                  <Pin size={18} />
                  <Star size={18} />
                  <span className="text-sm">{timestamp()}</span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button className="flex h-10 items-center gap-2 rounded-lg bg-cyan-500 px-4 font-semibold text-white hover:bg-cyan-600">
                    <Share2 size={16} /> Share
                  </button>
                  <Select
                    value="Link to Project"
                    onChange={() => {}}
                    size="md"
                    options={[
                      { value: "Link to Project", label: "Link to Project" },
                      { value: "Personal", label: "Personal" },
                      { value: "Attendance", label: "Attendance" },
                    ]}
                  />
                  <button className="h-10 rounded-lg bg-[#00b4d8] px-5 font-semibold text-white hover:bg-[#0077b6] transition-colors">
                    Save
                  </button>
                </div>
              </div>

              <input
                value={activeNote.title}
                onChange={(e) => updateActive("title", e.target.value)}
                className="mx-5 my-4 rounded-lg border border-slate-100 px-3 py-2 text-lg font-semibold outline-none focus:border-[#00b4d8]/30"
              />

              <div className="flex flex-wrap items-center gap-1 border-y border-slate-200 bg-slate-50 px-4 py-2 text-slate-600">
                {[
                  Bold,
                  Italic,
                  Underline,
                  Heading1,
                  Heading2,
                  Quote,
                  List,
                  ListOrdered,
                  AlignLeft,
                  AlignCenter,
                  AlignRight,
                  Link,
                ].map((Icon, index) => (
                  <button
                    key={index}
                    className="rounded-md p-2 hover:bg-white hover:text-slate-900"
                  >
                    <Icon size={18} />
                  </button>
                ))}
              </div>

              <textarea
                value={activeNote.body}
                onChange={(e) => updateActive("body", e.target.value)}
                placeholder="Start writing..."
                className="min-h-0 flex-1 resize-none p-5 text-lg text-slate-700 outline-none placeholder:text-slate-400"
              />
            </div>
          )}
        </div>
      </div>

      {deleteId != null &&
        createPortal(
          <>
            <div
              className="fixed inset-0 z-[99] bg-black/30"
              onClick={() => setDeleteId(null)}
            />
            <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 pointer-events-none">
              <div
                className="pointer-events-auto w-full max-w-sm rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <p className="text-sm font-bold text-slate-900">Delete note?</p>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  This note will be removed permanently. Continue?
                </p>
                <div className="mt-5 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setDeleteId(null)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteNote(deleteId)}
                    className="rounded-xl bg-red-500 px-4 py-2 text-sm font-bold text-white hover:bg-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </>,
          document.getElementById("modal-root"),
        )}
    </div>
  );
}
