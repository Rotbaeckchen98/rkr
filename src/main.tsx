import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  Users,
  MapPin,
  Flag,
  X,
  Hash,
  Shovel,
  Trash2,
  BrushCleaning,
  Paintbrush,
  Layers,
  ChevronRight,
  ChartNoAxesColumn,
  Footprints,
  RotateCcw,
} from "lucide-react";
import jobs from "./jobs.json";
import Plan from "./Plan";
import Hero from "./Hero";
import "@fontsource-variable/inter/index.css";
import "./style.css";
export type Job = (typeof jobs)[number];
const Stadium = lazy(() => import("./Stadium"));
const base = import.meta.env.BASE_URL.replace(/\/$/, "");
function currentPath() {
  const path = location.pathname;
  return path.startsWith(base + "/") ? path.slice(base.length) : path;
}
function go(path = "/") {
  history.pushState(
    { fromAdmin: currentPath().replace(/\/$/, "") === "/admin" },
    "",
    base + path,
  );
  window.dispatchEvent(new PopStateEvent("popstate"));
}
function Scanner({ close }: { close: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [msg, message] = useState("Halte den QR-Code vor die Kamera.");
  useEffect(() => {
    let stopped = false,
      stream: MediaStream | undefined,
      timer: number;
    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (stopped) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const v = ref.current!;
        v.srcObject = stream;
        await v.play();
        const decode = (await import("jsqr")).default;
        const canvas = document.createElement("canvas"),
          ctx = canvas.getContext("2d", { willReadFrequently: true })!;
        function read() {
          if (stopped) return;
          const w = (canvas.width = 640),
            h = (canvas.height = Math.round(
              (w * v.videoHeight) / v.videoWidth,
            ));
          ctx.drawImage(v, 0, 0, w, h);
          const result = decode(ctx.getImageData(0, 0, w, h).data, w, h);
          if (result) {
            const id = result.data
              .trim()
              .match(
                /^(?:(?:https?:\/\/[^/]+)?(?:\/rkr)?\/job\/)?(\d{3})\/?(?:[?#].*)?$/,
              )?.[1];
            if (jobs.some((j) => j.id === id)) return go("/job/" + id);
            message("Unbekannter QR-Code. Bitte erneut versuchen.");
          }
          timer = window.setTimeout(read, 180);
        }
        read();
      } catch {
        message(
          "Kamera nicht verfügbar. Prüfe HTTPS und Kamerazugriff oder gib die Nummer ein.",
        );
      }
    }
    start();
    return () => {
      stopped = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);
  return (
    <dialog
      ref={(el) => {
        el?.showModal();
      }}
      onCancel={close}
    >
      <button className="float-right" aria-label="Schließen" onClick={close}>
        <X />
      </button>
      <h2>QR-Code scannen</h2>
      <video muted playsInline ref={ref} className="rounded-xl my-4 w-full" />
      <p>{msg}</p>
    </dialog>
  );
}
function Home({ invalid }: { invalid: boolean }) {
  const [scan, setScan] = useState(false),
    [num, input] = useState(""),
    [error, fail] = useState(invalid);
  return (
    <main className="home">
      <div className="brand">
        <svg
          width="35"
          height="32"
          viewBox="0 0 36 32"
          stroke="currentColor"
          fill="none"
          strokeWidth="2.4"
          strokeLinejoin="round"
        >
          <ellipse cx="18" cy="14" rx="16" ry="6" />
          <path d="M2 14l3 11q13 8 26 0l3-11M11 19l1 9m13-9-1 9M18 8V1l6 2-6 2M8 16q10-5 20 0" />
        </svg>
        RK 2027<span>&nbsp;Nürnberg</span>
      </div>
      <section className="panel landing">
        <Hero />
        <h1>Danke für deine Mithilfe!</h1>
        <p>Scanne deine Jobkarte oder gib deine Jobkartennummer ein.</p>
        <button className="primary" onClick={() => setScan(true)}>
          <Camera />
          QR-Code scannen
        </button>
        <div className="divider">oder</div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const id = num.trim().padStart(3, "0");
            jobs.some((j) => j.id === id) ? go("/job/" + id) : fail(true);
          }}
        >
          <label className="field">
            <Hash size={21} />
            <input
              aria-label="Jobkartennummer"
              placeholder="Jobkartennummer"
              inputMode="numeric"
              value={num}
              onChange={(e) => {
                input(e.target.value);
                fail(false);
              }}
            />
          </label>
          {error && (
            <p role="alert">Jobkarte nicht gefunden. Bitte Nummer prüfen.</p>
          )}
          <button className="primary secondary">
            Jobkarte öffnen <ArrowRight size={20} />
          </button>
        </form>
      </section>
      <div className="examples">
        Beispieljobkarten
        <div className="flex gap-2 justify-center mt-3">
          {jobs.map((j) => (
            <a href={base + "/job/" + j.id} key={j.id}>
              #{j.id}
            </a>
          ))}
        </div>
      </div>
      <a
        className="self-center flex items-center gap-2 text-sm font-semibold text-slate-600 py-2"
        href={base + "/admin/"}
      >
        <ChartNoAxesColumn size={18} />
        Adminübersicht
      </a>
      {scan && <Scanner close={() => setScan(false)} />}
    </main>
  );
}
const icons: Record<string, typeof Shovel> = {
  Besen: BrushCleaning,
  Schaufel: Shovel,
  Spachtel: Paintbrush,
  Tuch: Layers,
  Müllsack: Trash2,
};
type Progress = { checks: number[]; done: boolean };
function readProgress(id: string): Progress {
  const saved = localStorage.getItem("stadionclean:" + id);
  return saved ? JSON.parse(saved) : { checks: [], done: false };
}
function loadJobs() {
  return jobs.map((job) => ({ ...job, ...readProgress(job.id) }));
}
function Admin() {
  const [cards, update] = useState(loadJobs);
  useEffect(() => {
    const refresh = () => update(loadJobs());
    window.addEventListener("storage", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);
  const finished = cards.filter((card) => card.done).length;
  const active = cards.filter(
    (card) => !card.done && card.checks.length > 0,
  ).length;
  const checked = cards.reduce((sum, card) => sum + card.checks.length, 0);
  const total = cards.reduce((sum, card) => sum + card.tasks.length, 0);
  return (
    <main className="job admin">
      <header>
        <button aria-label="Zur Startseite" onClick={() => go()}>
          <ArrowLeft />
        </button>
        Adminübersicht
      </header>
      <section className="panel">
        <h1>Reinigungsfortschritt</h1>
        <div className="flex items-baseline gap-3 mt-4">
          <strong className="text-4xl text-blue-600">
            {Math.round((100 * checked) / total)} %
          </strong>
          <p>
            {checked} von {total} Aufgaben
          </p>
        </div>
        <progress aria-label="Erledigte Aufgaben" value={checked} max={total} />
        <div className="grid grid-cols-3 text-center divide-x divide-slate-200 mt-2 text-xs sm:text-sm text-slate-600">
          {[
            [cards.length - finished - active, "Offen"],
            [active, "In Arbeit"],
            [finished, "Abgeschlossen"],
          ].map(([count, label]) => (
            <div key={label}>
              <strong className="block text-xl text-slate-900">{count}</strong>
              {label}
            </div>
          ))}
        </div>
      </section>
      <section className="panel">
        <h2>Jobkarten</h2>
        <p className="text-sm">
          {finished} von {cards.length} abgeschlossen
        </p>
        {cards.map((card) => (
          <button
            key={card.id}
            className="admin-row"
            onClick={() => go("/job/" + card.id)}
          >
            <div className="flex items-center gap-1">
              <strong>Block {card.block}</strong>
              <span className="text-sm text-slate-500">#{card.id}</span>
              <small
                className={
                  card.done
                    ? "done"
                    : card.checks.length
                      ? "working"
                      : "pending"
                }
              >
                {card.done
                  ? "Abgeschlossen"
                  : card.checks.length
                    ? "In Arbeit"
                    : "Offen"}
              </small>
              <ChevronRight size={16} />
            </div>
            <div className="flex justify-between text-sm text-slate-500 mt-1">
              <span>{card.section}</span>
              <span>
                {card.checks.length}/{card.tasks.length} Aufgaben
              </span>
            </div>
            <progress
              aria-label={"Aufgaben Block " + card.block}
              max={card.tasks.length}
              value={card.checks.length}
            />
          </button>
        ))}
      </section>
      <p className="text-center text-sm">
        Die Übersicht zeigt nur den Fortschritt aus diesem Browser.
      </p>
    </main>
  );
}
function Card({ j }: { j: Job }) {
  const [flat, setFlat] = useState(false);
  const key = "stadionclean:" + j.id;
  const [state, set] = useState(() => readProgress(j.id));
  const fromAdmin = history.state?.fromAdmin;
  function save(checks: number[], done = false) {
    localStorage.setItem(key, JSON.stringify({ checks, done }));
    set({ checks, done });
  }
  const dialog = useRef<HTMLDialogElement>(null),
    [success, show] = useState(false);
  const { checks, done } = state;
  if (success)
    return (
      <main className="home">
        <section className="panel text-center">
          <Check className="success" />
          <h1>Vielen Dank für eure Unterstützung!</h1>
          <p className="my-6">
            Ihr habt Block {j.block} erfolgreich abgeschlossen.
          </p>
          {fromAdmin && (
            <button className="primary" onClick={() => history.back()}>
              Zur Adminübersicht
            </button>
          )}
          <button className="primary" onClick={() => go()}>
            Zur Startseite
          </button>
          <button
            className="primary secondary"
            onClick={() => {
              go();
              setTimeout(() => document.querySelector("input")?.focus(), 100);
            }}
          >
            Weitere Jobkarte öffnen
          </button>
        </section>
      </main>
    );
  return (
    <main className="job">
      <header>
        <button
          aria-label="Zurück"
          onClick={() => (fromAdmin ? history.back() : go())}
        >
          <ArrowLeft />
        </button>
        Jobkarte #{j.id}
        <small className={done ? "done" : ""}>
          ● {done ? "Abgeschlossen" : "Offen"}
        </small>
      </header>
      <section className="panel location">
        <h1>Block {j.block}</h1>
        <p>
          {j.section} · {j.level}
        </p>
        <div className="steps">
          {["Unter der VIP-Brücke", ...j.steps, "Block " + j.block].map(
            (s, i) => {
              const Icon = [MapPin, Footprints, ArrowRight, Flag][i];
              return (
                <div key={s}>
                  <Icon size={18} />
                  {s}
                </div>
              );
            },
          )}
        </div>
        <div className="view-switch" role="group" aria-label="Stadionansicht">
          <button aria-pressed={!flat} onClick={() => setFlat(false)}>
            3D-Modell
          </button>
          <button aria-pressed={flat} onClick={() => setFlat(true)}>
            2D-Blockplan
          </button>
        </div>
        {flat ? (
          <Plan j={j} />
        ) : (
          <Suspense
            fallback={
              <div className="map grid place-items-center">
                Stadion wird geladen …
              </div>
            }
          >
            <Stadium j={j} />
          </Suspense>
        )}
      </section>
      <section className="panel">
        <h2>Das benötigt ihr</h2>
        <div className="flex my-5">
          {Object.entries(j.materials).map(([m, q]) => {
            const Icon = icons[m];
            return (
              <div className="flex-1 text-center text-sm" key={m}>
                <Icon className="mx-auto mb-2 text-blue-600" />
                {q} × {m}
              </div>
            );
          })}
        </div>
        <div className="flex justify-center gap-2 font-semibold">
          <Users />
          {j.helpers} Helfer benötigt
        </div>
      </section>
      <section className="panel">
        <span className="float-right text-slate-500">
          {checks.length} / {j.tasks.length}
        </span>
        <b>Deine Aufgabe</b>
        <h2>{j.title}</h2>
        <p>
          Bitte reinigt gemeinsam den zugewiesenen Block und achtet darauf, dass
          keine Abfälle zurückbleiben.
        </p>
        <progress value={checks.length} max={j.tasks.length} />
        {j.tasks.map((t, i) => (
          <label className="task" key={t}>
            <input
              type="checkbox"
              disabled={done}
              checked={checks.includes(i)}
              onChange={(e) =>
                save(
                  e.target.checked
                    ? [...checks, i]
                    : checks.filter((n) => n !== i),
                )
              }
            />
            <span>{t}</span>
          </label>
        ))}
      </section>
      <button
        disabled={done}
        className="primary green"
        onClick={() => dialog.current?.showModal()}
      >
        <Check /> Jobkarte abgeschlossen
      </button>
      {done && (
        <button
          className="flex gap-2 mx-auto mt-5 text-slate-600"
          onClick={() => save([])}
        >
          <RotateCcw />
          Demo zurücksetzen
        </button>
      )}
      <dialog ref={dialog}>
        <h2>Habt ihr alle Aufgaben erledigt?</h2>
        <button
          className="primary green"
          onClick={() => {
            save(
              j.tasks.map((_, i) => i),
              true,
            );
            show(true);
            window.scrollTo(0, 0);
          }}
        >
          Ja, abschließen
        </button>
        <button
          className="primary secondary"
          onClick={() => dialog.current?.close()}
        >
          Zurück
        </button>
      </dialog>
    </main>
  );
}
function App() {
  const [path, update] = useState(currentPath);
  useEffect(() => {
    const change = () => {
      update(currentPath());
      window.scrollTo(0, 0);
    };
    window.addEventListener("popstate", change);
    return () => window.removeEventListener("popstate", change);
  }, []);
  if (path === "/admin" || path === "/admin/") return <Admin />;
  const job = jobs.find((j) => path.replace(/\/$/, "") === "/job/" + j.id);
  return job ? <Card j={job} key={job.id} /> : <Home invalid={path !== "/"} />;
}
createRoot(document.getElementById("root")!).render(<App />);
