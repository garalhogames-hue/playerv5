import RadioPlayer from "@/components/RadioPlayer";

export default function Page() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-xl card p-5">
        <div className="flex items-center gap-3 mb-4">
          <img
            src="/logo.png"
            alt="Rádio Habblive"
            className="w-12 h-12 rounded"
          />
          <div>
            <h1 className="text-xl font-semibold">Rádio Habblive</h1>
            <p className="text-white/70 text-sm">Tocando as Melhores!</p>
          </div>
        </div>
        <RadioPlayer />
        <footer className="mt-6 text-center text-xs text-white/40">
          Rádio Habblive — player externo
        </footer>
      </div>
    </main>
  );
}
