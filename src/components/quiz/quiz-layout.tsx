"use client";

import { ListIcon } from "lucide-react";
import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { PANEL_MAX, PANEL_MIN, clampPanelWidth, readPanelPrefs, type PanelPrefs } from "@/lib/quiz/panel";

const STORAGE_KEY = "latihan-cat:panel";
const DESKTOP = "(min-width: 768px)";

// Cadangan bila localStorage tidak bisa dipakai (mis. mode privat).
let memory: string | null = null;
const listeners = new Set<() => void>();

function subscribePrefs(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function loadPrefs() {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? memory;
  } catch {
    return memory;
  }
}

function savePrefs(prefs: PanelPrefs) {
  memory = JSON.stringify(prefs);
  try {
    localStorage.setItem(STORAGE_KEY, memory);
  } catch {
    // cukup diingat selama halaman terbuka
  }
  listeners.forEach((listener) => listener());
}

function subscribeDesktop(listener: () => void) {
  const query = window.matchMedia(DESKTOP);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

type Props = {
  topBar: ReactNode;
  children: ReactNode;
  /** Isi daftar soal. `overlay` bernilai true di HP, tempat panel menimpa soal. */
  panel: (controls: { close: () => void; overlay: boolean }) => ReactNode;
  openLabel: string;
};

const ListContext = createContext<{ label: string; open: () => void; docked: boolean } | null>(null);

/** true bila daftar soal tampil di samping soal. */
export function useListDocked() {
  return useContext(ListContext)?.docked ?? false;
}

/** Petunjuk tombol keyboard di dalam baris tombol; hanya bila barisnya cukup lebar. */
export function KeyboardHint({ children }: { children: ReactNode }) {
  return <p className="mr-1.5 ml-auto hidden items-center gap-1.5 text-xs text-slate-600 @3xl:flex">{children}</p>;
}

export function Key({ children }: { children: ReactNode }) {
  return <Kbd className="border border-b-2 border-slate-300 bg-background font-bold text-foreground">{children}</Kbd>;
}

/** Baris tombol di bawah soal. Di HP menempel di dasar layar, lengkap dengan tombol daftar soal. */
export function QuizActions({ children }: { children: ReactNode }) {
  const list = useContext(ListContext);

  return (
    <div className="flex flex-wrap gap-2.5 md:*:h-10 max-sm:sticky max-sm:mt-auto max-sm:bottom-0 max-sm:z-10 max-sm:-mx-4 max-sm:-mb-6 max-sm:gap-2 max-sm:border-t max-sm:bg-background max-sm:px-4 max-sm:py-3">
      {children}
      {list && (
        <Button variant="outline" className="size-11 rounded-full px-0 sm:hidden" aria-label={list.label} onClick={list.open}>
          <ListIcon />
        </Button>
      )}
    </div>
  );
}

// Soal di kiri, daftar soal di kanan. Di website panelnya bisa digeser dan ditutup;
// di HP panelnya dibuka lewat tombol.
export function QuizLayout({ topBar, children, panel, openLabel }: Props) {
  const raw = useSyncExternalStore(subscribePrefs, loadPrefs, () => null);
  // null selama dirender di server: panel baru dipasang setelah ukuran layar diketahui.
  const desktop = useSyncExternalStore<boolean | null>(
    subscribeDesktop,
    () => window.matchMedia(DESKTOP).matches,
    () => null,
  );
  const [sheetOpen, setSheetOpen] = useState(false);
  const prefs = readPanelPrefs(raw);
  const docked = desktop === true && prefs.open;
  const openList = () => (desktop ? savePrefs({ ...prefs, open: true }) : setSheetOpen(true));

  return (
    <ListContext value={{ label: openLabel, open: openList, docked }}>
      <div className="flex h-dvh flex-col">
        {topBar}
        <ResizablePanelGroup orientation="horizontal" className="min-h-0 flex-1 border-t-0">
          <ResizablePanel id="soal">
            {/* relative: isi absolut (mis. radio sr-only) tetap di dalam area scroll ini, tidak memanjangkan halaman. */}
            <main className="relative h-full overflow-y-auto bg-muted">
              <div className="@container mx-auto flex w-full max-w-206 flex-col gap-3 px-4 py-4 max-sm:min-h-full md:px-6">
                {(desktop === false || (desktop && !prefs.open)) && (
                  <Button
                    variant="outline"
                    // Di HP tombolnya ada di baris bawah, dekat jempol.
                    className="self-end rounded-full max-sm:hidden"
                    onClick={openList}
                  >
                    <ListIcon /> {openLabel}
                  </Button>
                )}
                {children}
              </div>
            </main>
          </ResizablePanel>

          {docked && (
            <>
              <ResizableHandle
                withHandle
                aria-label="Ubah lebar daftar soal"
                className="[&>div]:h-12 [&>div]:w-[3px] data-[separator=active]:[&>div]:bg-primary data-[separator=focus]:[&>div]:bg-primary data-[separator=hover]:[&>div]:bg-primary"
              />
              <DockedPanel prefs={prefs}>
                {panel({ close: () => savePrefs({ ...prefs, open: false }), overlay: false })}
              </DockedPanel>
            </>
          )}
        </ResizablePanelGroup>

        {desktop === false && (
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetContent showCloseButton={false} className="gap-0 bg-background data-[side=right]:w-[85%]">
              <SheetTitle className="sr-only">Daftar soal</SheetTitle>
              {panel({ close: () => setSheetOpen(false), overlay: true })}
            </SheetContent>
          </Sheet>
        )}
      </div>
    </ListContext>
  );
}

function DockedPanel({ prefs, children }: { prefs: PanelPrefs; children: ReactNode }) {
  // Lebar awal hanya dibaca sekali saat panel dipasang; selanjutnya diatur oleh geseran.
  const [initialWidth] = useState(prefs.width);

  return (
    <ResizablePanel
      id="daftar"
      defaultSize={initialWidth}
      minSize={PANEL_MIN}
      maxSize={PANEL_MAX}
      groupResizeBehavior="preserve-pixel-size"
      onResize={(size, _id, previous) => {
        // Panggilan pertama (saat dipasang) bukan geseran pengguna.
        if (previous) savePrefs({ open: true, width: clampPanelWidth(size.inPixels) });
      }}
    >
      <aside aria-label="Daftar soal" className="h-full bg-muted">
        {children}
      </aside>
    </ResizablePanel>
  );
}
