/**
 * MESSAGES in the client dashboard. SAMPLE conversation for the preview: the
 * coach's lines are invented to show the design, not things Yash has said.
 * Real messages need accounts and the server, and only the client and their
 * coach may read them.
 */
export type SampleMessage = { from: "coach" | "me"; daysAgo: number; time: string; text: string };

export const sampleThread: SampleMessage[] = [
  { from: "coach", daysAgo: 4, time: "18:10", text: "How did Monday's push session feel? Any shoulder trouble on the last set?" },
  { from: "me", daysAgo: 4, time: "19:42", text: "Shoulder was fine. The last set was hard, I stopped at 8." },
  { from: "coach", daysAgo: 4, time: "19:55", text: "8 clean ones beat 10 rough ones. Keep the same weight this week." },
  { from: "me", daysAgo: 1, time: "13:05", text: "I am at a wedding on Saturday. What do I do about dinner?" },
  { from: "coach", daysAgo: 1, time: "14:20", text: "Enjoy it. Start with salad and paneer, one plate of what you love, then back to normal on Sunday." },
];

/** One tap to start a message. Keep to four. */
export const quickQuestions = ["Can I swap a meal?", "This exercise hurts", "I missed a workout", "I am travelling this week"];
export const messagesNote = "Preview: your message stays in this browser. Your coach can answer here once accounts are connected.";
export const urgentNote = "Not for emergencies. If you have chest pain or feel faint, call 112.";
