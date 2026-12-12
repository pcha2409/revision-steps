"use client";

import { useState } from "react";

export default function Home() {
  const [notes, setNotes] = useState("");

  
const [loading, setLoading] = useState(false);

const [error, setError] = useState("");
const [quiz, setQuiz] = useState<{
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topic: string;
} | null>(null);

const [selected, setSelected] = useState<number | null>(null);
const [stair, setStair] = useState(0);
const [lives, setLives] = useState(3);

function resetGame() {
  setQuiz(null);
  setSelected(null);
  setStair(0);
  setLives(3);
  setError("");
}

function chooseAnswer(index: number) {
  if (!quiz || selected !== null || lives === 0) return;

  setSelected(index);

  if (index === quiz.correctIndex) {
    setStair(previous => previous + 1);
  } else {
    setStair(previous => Math.max(0, previous - 1));
    setLives(previous => previous - 1);
  }
}

async function generateQuestion() {
  setLoading(true);
  setQuiz(null);
  setSelected(null); // this will clear the previous selection of the user
  setError("");

  try {
    const response = await fetch("/api/question", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes }),
    });

    if (response.status === 404) {
      throw new Error("Check that src/app/api/question/route.ts exists.");
    }

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Couldn’t generate a question.");
    }

    setQuiz(data);
  } catch (err) {
    setError(err instanceof Error ? err.message : "Please try again.");
  } finally {
    setLoading(false);
  }
}

  return (
    <main className="min-h-screen bg-violet-50 px-6 py-16 text-slate-900">
      <div className="mx-auto max-w-xl">
        <h1 className="text-4xl font-bold">Generate</h1>
        <p className="mt-3 text-lg">
          Enter a topic or paste your lecture notes to start. Each correct answer
  moves your frog up one stair. You have three lives.
        </p>

        <label htmlFor="notes" className="mt-8 block font-semibold">
          Paste your lecture notes/topics
        </label>
        <textarea
  id="notes"
  rows={8}
  value={notes}
  disabled={loading}
  onChange={(event) => {
    setNotes(event.target.value);
    resetGame();
  }}
  placeholder="Enter a topic or paste your lecture notes..."
  className="mt-2 w-full rounded-xl border border-slate-400 bg-white p-4 focus:outline-violet-700"
/>

        <p className="mt-2 text-sm text-slate-600">
  {notes.trim().length.toLocaleString()} / 30,000 characters
</p>

        <button
  type="button"
  onClick={generateQuestion}
  disabled={
  loading ||
  lives === 0 ||
  (quiz !== null && selected === null) ||
  notes.trim().length === 0 ||
  notes.trim().length > 30000
}
  className="mt-4 rounded-lg bg-violet-700 px-5 py-3 font-semibold text-white disabled:opacity-40"
>
  {loading ? "Generating…" : quiz ? "Next question" : "Start game"}
</button>

{error && <p role="alert" className="mt-3 text-red-700">{error}</p>}


  <section className="mt-6 rounded-xl bg-white p-5 shadow-sm">
  <p aria-live="polite" className="font-semibold">
    Stair {stair} · Lives {lives}/3 {"❤️".repeat(lives)}
  </p>

  <div className="my-5 flex items-end" aria-hidden="true">
    {[0, 1, 2, 3, 4].map((position) => {
      const stepNumber = Math.max(0, stair - 3) + position;

      return (
        <div key={stepNumber} className="w-14 text-center">
          <div className="h-9 text-2xl">
            {stair === stepNumber ? "🐸" : ""}
          </div>
          <div
            className="rounded-t border border-violet-300 bg-violet-200"
            style={{ height: 24 + position * 12 }}
          >
            {stepNumber}
          </div>
        </div>
      );
    })}
  </div>

  {quiz && (
    <>
      <h2 className="font-semibold">{quiz.question}</h2>

      <div className="mt-3 grid gap-2">
        {quiz.options.map((option, index) => (
          <button
            key={index}
            type="button"
            onClick={() => chooseAnswer(index)}
            disabled={selected !== null || lives === 0}
            className="rounded-lg border border-violet-300 p-3 text-left enabled:hover:bg-violet-50"
          >
            {option}
          </button>
        ))}
      </div>

      {selected !== null && (
        <div role="status" className="mt-4">
          <p className="font-semibold">
            {selected === quiz.correctIndex
              ? "Correct! Up one stair."
              : `You lost a heart. The correct answer was ${quiz.options[quiz.correctIndex]}.`}
          </p>
          <p className="mt-1">{quiz.explanation}</p>
        </div>
      )}
    </>
  )}

  {lives === 0 && (
    <div className="mt-5">
      <p className="font-bold">Game over</p>
      <button
        type="button"
        onClick={resetGame}
        className="mt-2 rounded-lg bg-violet-700 px-4 py-2 text-white"
      >
        Play again
      </button>
    </div>
  )}
</section>

      </div>
    </main>
  );
}