
/* =========================
   STUDYSPARK - MOTIVATION
   500 ORIGINAL COMBINATIONS
   ========================= */

const quoteBeginnings = [
    "Believe in yourself",
    "Keep moving forward",
    "Your progress matters",
    "Never underestimate yourself",
    "You are capable",
    "Every small step",
    "Stay patient",
    "Choose to grow",
    "Your dreams deserve",
    "Keep showing up",
    "Trust your journey",
    "Today is an opportunity",
    "Success begins",
    "Your effort counts",
    "Be proud of yourself",
    "Focus on progress",
    "You can learn",
    "Give yourself time",
    "Keep your curiosity",
    "Make today meaningful",
    "Your future starts",
    "Take one step",
    "Stay open to growth",
    "You have the power",
    "Let your effort"
];

const quoteEndings = [
    "and keep working toward your goals.",
    "even when things feel difficult.",
    "because every effort has value.",
    "and celebrate every little achievement.",
    "without comparing your journey to others.",
    "because learning takes time.",
    "and remember that mistakes help you learn.",
    "with patience and determination.",
    "one day at a time.",
    "because consistency makes a difference.",
    "and don't give up on what matters.",
    "even if progress feels slow.",
    "by believing in your potential.",
    "and give yourself credit for trying.",
    "because you deserve to reach your goals.",
    "without expecting perfection.",
    "and keep discovering what you can do.",
    "by taking small and meaningful steps.",
    "and make room for new opportunities.",
    "because your journey is worth it."
];

const motivationQuotes = [];

for (const beginning of quoteBeginnings) {
    for (const ending of quoteEndings) {
        motivationQuotes.push(beginning + " " + ending);
    }
}
