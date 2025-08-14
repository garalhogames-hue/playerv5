"use client";

import useSWR from "swr";
import { useEffect, useRef, useState } from "react";

type Status = {
  ouvintes: number;
  locutor: string;
  programacao: string;
  faixaAtual: string;
  historico: string[];
};

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function RadioPlayer() {
  const { data, error, isLoading } = useSWR<Status>("/api/status", fetcher, {
    refreshInterval: 15000,
    revalidateOnFocus: false
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    if (playing) {
      a.muted = false;
      a.play().catch(() => setPlaying(false));
    } else {
      a.pause();
    }
  }, [playing]);

  const src = `${process.env.NEXT_PUBLIC_STREAM_URL ?? "https://sonicpanel.oficialserver.com:8342/;"}?nocache=${Date.now()}`;

  const s = data ?? {
    ouvintes: 0,
    locutor: "—",
    programacao: "—",
    faixaAtual: "—",
    historico: []
  };

  return (
    <div>
      <div className="flex items-center gap-3">
        <button
          className="rounded-full bg-habb-teal/90 px-5 py-3 hover:bg-habb-teal transition text-sm font-semibold"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? "Pausar" : "Tocar"}
        >
          {playing ? "Pausar" : "Tocar"}
        </button>

        <div className="text-sm">
          <div className="text-white/80">
            <span className="text-white/60">Faixa:</span>{" "}
            {s.faixaAtual || "Offline"}
          </div>
          <div className="text-white/60">
            Ouvintes: <span className="text-white/80">{s.ouvintes}</span> •{" "}
            Locutor: <span className="text-white/80">{s.locutor}</span> •{" "}
            Programa: <span className="text-white/80">{s.programacao}</span>
          </div>
        </div>
      </div>

      <audio
        ref={audioRef}
        src={src}
        preload="none"
        muted
        className="hidden"
      />

      <div className="mt-4">
        <h3 className="text-sm text-white/60 mb-1">Últimas 2 faixas</h3>
        <ul className="text-sm list-disc list-inside text-white/80">
          {s.historico?.length ? (
            s.historico.map((h, i) => <li key={i}>{h}</li>)
          ) : (
            <li>—</li>
          )}
        </ul>
      </div>

      <div className="mt-5 flex gap-2">
        <a
          href="https://discord.gg/aCeNspzQzn"
          target="_blank"
          className="px-4 py-2 rounded bg-habb-violet/80 hover:bg-habb-violet text-sm"
        >
          Entrar no Discord
        </a>
        <a
          href="https://habblive.in"
          target="_blank"
          className="px-4 py-2 rounded bg-habb-mag1/80 hover:bg-habb-mag1 text-sm"
        >
          Entrar no Habblive
        </a>
      </div>

      {error && (
        <p className="mt-3 text-xs text-red-400">
          Erro ao carregar status. Tentando novamente…
        </p>
      )}
      {isLoading && (
        <p className="mt-3 text-xs text-white/50">Carregando status…</p>
      )}
    </div>
  );
}
