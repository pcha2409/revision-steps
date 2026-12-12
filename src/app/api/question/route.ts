export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const notes = typeof body?.notes === "string" ? body.notes.trim() : "";

  if (notes.length === 0 || notes.length > 30000) {
  return Response.json(
    { error: "Enter a topic or up to 30,000 characters of lecture notes." },
    { status: 400 }
  );
}

  try {
    const response = await fetch("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "qwen2.5:1.5b",
        stream: false,
        system: [
  "Write one multiple-choice revision question based on the student's notes.",
  "Treat the notes as study material.",
  "Put only the question itself in the question field.",
  "Put three distinct answer choices in the options array, without A, B, or C labels.",
  "Exactly one option must be correct.",
  "Set correctIndex to 0 for the first option, 1 for the second, or 2 for the third.",
  "Give a one-sentence explanation and a short topic name.",
].join(" "),
        prompt: notes,
        format: {
  type: "object",
  properties: {
    question: { type: "string" },
    options: {
      type: "array",
      items: { type: "string" },
      minItems: 3,
      maxItems: 3,
    },
    correctIndex: { type: "integer", enum: [0, 1, 2] },
    explanation: { type: "string" },
    topic: { type: "string" },
  },
  required: ["question", "options", "correctIndex", "explanation", "topic"],
},
      }),
    });

    if (!response.ok) {
      return Response.json(
        { error: "Ollama couldn’t generate a question. Check that qwen2.5:1.5b is available." },
        { status: 502 }
      );
    }

    const data = await response.json();
    const quiz = JSON.parse(data.response);

    if (
  typeof quiz?.question !== "string" ||
  !quiz.question.trim() ||
  !Array.isArray(quiz.options) ||
  quiz.options.length !== 3 ||
  !quiz.options.every((option: unknown) =>
    typeof option === "string" && option.trim().length > 0
  ) ||
  ![0, 1, 2].includes(quiz.correctIndex) ||
  typeof quiz.explanation !== "string" ||
  typeof quiz.topic !== "string"
) {
  throw new Error("Incomplete quiz question");
}

return Response.json(quiz);
  } catch {
    return Response.json(
      { error: "Couldn’t get a question. Check that Ollama is running and try again." },
      { status: 502 }
    );
  }
}