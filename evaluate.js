// Tests the AI: how often does it pick the right topic for a question?
// Each line is a question and the topic it should find.

const TEST_QUESTIONS = [
  ["How do I find how steep a graph is at one point?", "Derivatives"],
  ["I'm lost on the chain rule", "Derivatives"],
  ["How do I find the maximum of a function?", "Derivatives"],
  ["What are the odds of rolling two sixes?", "Statistics"],
  ["What does a p-value actually tell me?", "Statistics"],
  ["How spread out are my data points from the average?", "Statistics"],
  ["How do I multiply two grids of numbers?", "Linear algebra"],
  ["How do I solve three equations with three unknowns?", "Linear algebra"],
  ["What is an eigenvalue?", "Linear algebra"],
  ["Why do I have brown eyes if both parents have blue?", "Genetics"],
  ["How do Punnett squares work?", "Genetics"],
  ["How is a protein made from RNA?", "Genetics"],
  ["What does the mitochondria do?", "Cells"],
  ["What are the stages when one cell splits into two?", "Cells"],
  ["How does stuff get in and out through the membrane?", "Cells"],
  ["What happens to rabbits if all the foxes disappear?", "Ecology"],
  ["Why are wolves important to the forest?", "Ecology"],
  ["How does energy move from plants to animals?", "Ecology"],
  ["Why do sodium and chlorine stick together?", "Chemical bonding"],
  ["What is the difference between sharing and transferring electrons?", "Chemical bonding"],
  ["How do I draw a Lewis structure?", "Chemical bonding"],
  ["Why does lemon juice turn the paper red?", "Acids and bases"],
  ["How do I work out the pH of vinegar?", "Acids and bases"],
  ["What makes a solution neutral?", "Acids and bases"],
  ["I never get the same number of atoms on both sides", "Balancing equations"],
  ["How many grams of product will I get from the reaction?", "Balancing equations"],
  ["I don't understand moles", "Balancing equations"],
  ["How fast is a ball going when it hits the ground?", "Forces and motion"],
  ["Why does a heavy box need a bigger push to get moving?", "Forces and motion"],
  ["How do Newton's laws work?", "Forces and motion"],
  ["Why did the bulb go out when I added another one?", "Electric circuits"],
  ["How do I use Ohm's law?", "Electric circuits"],
  ["What is the difference between series and parallel?", "Electric circuits"],
  ["Why does a straw look bent in water?", "Waves and light"],
  ["How does a prism make a rainbow?", "Waves and light"],
  ["Why does an ambulance siren change pitch as it passes?", "Waves and light"],
  ["I can't write a good opening for my paper", "Essay writing"],
  ["How do I back up my argument with evidence?", "Essay writing"],
  ["My conclusion just repeats the introduction", "Essay writing"],
  ["I don't get what the author means by comparing love to a rose", "Poetry"],
  ["How do I analyse a sonnet?", "Poetry"],
  ["What is the difference between a simile and a metaphor?", "Poetry"],
  ["When do I use a semicolon?", "Grammar"],
  ["Is it who or whom?", "Grammar"],
  ["I keep mixing up their, there and they're", "Grammar"],
  ["Why did Germany invade Poland?", "World wars"],
  ["What caused the First World War?", "World wars"],
  ["What happened on D-Day?", "World wars"],
  ["Who was Julius Caesar?", "Ancient history"],
  ["How did the Egyptians build the pyramids?", "Ancient history"],
  ["Why did the Roman empire fall?", "Ancient history"],
  ["Why did Rosa Parks refuse to give up her seat?", "Civil rights"],
  ["What did the march on Washington achieve?", "Civil rights"],
  ["Why were schools separated by race?", "Civil rights"],
  ["My function keeps calling itself and never stops", "Recursion"],
  ["What is a base case?", "Recursion"],
  ["How do I solve the Towers of Hanoi?", "Recursion"],
  ["How do I combine data from two tables?", "Databases"],
  ["What is a primary key?", "Databases"],
  ["My SELECT statement returns duplicate rows", "Databases"],
  ["My computer can't reach the server, how do I ping it?", "Networking"],
  ["How do I calculate a subnet mask?", "Networking"],
  ["What is the difference between TCP and UDP?", "Networking"],
  ["When do I use fui and when iba?", "Spanish verbs"],
  ["I mix up ser and estar", "Spanish verbs"],
  ["How do I conjugate irregular verbs like tener?", "Spanish verbs"],
  ["How do you say library in Spanish?", "Spanish vocabulary"],
  ["I need to memorise Spanish words for food", "Spanish vocabulary"],
  ["What does biblioteca mean?", "Spanish vocabulary"],
  ["I freeze when I have to talk to a native Spanish speaker", "Spanish conversation"],
  ["How do I roll my r's?", "Spanish conversation"],
  ["I can read Spanish but can't understand it when people speak", "Spanish conversation"],
];

// The simple alternative to AI: count how many words the question and the topic share.
// Words under four letters, such as "the" and "how", are skipped.
function rankByWords(question) {
  const wordsIn = (text) => text.toLowerCase().match(/[a-z]{4,}/g) ?? [];
  const asked = wordsIn(question);
  const countShared = (a, b) => new Set(a.filter((word) => b.includes(word))).size;
  return TOPICS
    .map((topic) => ({ ...topic, score: countShared(wordsIn(`${topic.name} ${topic.about}`), asked) }))
    .filter((topic) => topic.score > 0)
    .sort((a, b) => b.score - a.score);
}

function addLine(text, tag = "p") {
  const line = document.createElement(tag);
  line.textContent = text;
  document.getElementById("results").append(line);
}

document.getElementById("run").addEventListener("click", async () => {
  const status = document.getElementById("status");
  const right = { aiFirst: 0, aiTop3: 0, wordsFirst: 0, wordsTop3: 0 };
  const misses = [];
  document.getElementById("results").replaceChildren();

  try {
    for (const [i, [question, answer]] of TEST_QUESTIONS.entries()) {
      status.textContent = `Testing question ${i + 1} of ${TEST_QUESTIONS.length}. The first one waits for the AI to download.`;
      const ai = (await rankTopics(question)).map((topic) => topic.name);
      const words = rankByWords(question).map((topic) => topic.name);

      if (ai[0] === answer) right.aiFirst++;
      else misses.push(`"${question}" should be ${answer}. The AI said ${ai[0]}.`);
      if (ai.slice(0, 3).includes(answer)) right.aiTop3++;
      if (words[0] === answer) right.wordsFirst++;
      if (words.slice(0, 3).includes(answer)) right.wordsTop3++;
    }
  } catch (error) {
    console.error(error);
    status.textContent = "The AI could not load. Check your internet connection and try again.";
    return;
  }

  const total = TEST_QUESTIONS.length;
  const percent = (count) => `${count} of ${total} (${Math.round(100 * count / total)}%)`;
  status.textContent = "Done.";
  addLine("Right topic in first place", "h2");
  addLine(`AI: ${percent(right.aiFirst)}. Word matching: ${percent(right.wordsFirst)}.`);
  addLine("Right topic in the top three", "h2");
  addLine(`AI: ${percent(right.aiTop3)}. Word matching: ${percent(right.wordsTop3)}.`);
  addLine("Questions the AI got wrong", "h2");
  misses.forEach((miss) => addLine(miss));
});
