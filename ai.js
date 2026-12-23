// The AI part: finds which study topics are closest in meaning to a question.
//
// How it works:
// 1. A small language model turns a sentence into 384 numbers, called an embedding.
//    Sentences with similar meanings get similar numbers.
// 2. We make an embedding for every topic in data.js, once.
// 3. We make an embedding for the student's question and compare it with each topic.
//
// The model runs inside the browser. The question is never sent to a server.

const LIBRARY = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js";
const MODEL = "Xenova/all-MiniLM-L6-v2";

// If even the best topic scores below this, the page says it is not sure.
const NOT_SURE = 0.2;

let ready = null; // set on first use, so the model is only downloaded once

// Downloads the model and prepares the topics. `onProgress` receives a number from 0 to 100.
async function loadAI(onProgress) {
  const { pipeline } = await import(LIBRARY);
  const model = await pipeline("feature-extraction", MODEL, {
    dtype: "q8", // the compressed version: about 23 MB instead of 90 MB
    progress_callback: (event) => {
      if (event.status === "progress" && event.file.endsWith(".onnx")) onProgress(Math.round(event.progress));
    },
  });

  // Turns a list of sentences into a list of embeddings.
  const embed = async (sentences) => {
    const output = await model(sentences, { pooling: "mean", normalize: true });
    return output.tolist();
  };

  const topicEmbeddings = await embed(TOPICS.map((topic) => `${topic.name}: ${topic.about}`));
  return { embed, topicEmbeddings };
}

// How alike two embeddings are: near 0 means unrelated, 1 means the same.
// This is cosine similarity. Our embeddings all have length 1, so it is just
// "multiply each pair of numbers and add them up".
function similarity(a, b) {
  return a.reduce((sum, value, i) => sum + value * b[i], 0);
}

// Returns every topic with a score, closest first.
async function rankTopics(question, onProgress = () => {}) {
  ready ??= loadAI(onProgress);
  try {
    const { embed, topicEmbeddings } = await ready;
    const [questionEmbedding] = await embed([question]);
    return TOPICS
      .map((topic, i) => ({ ...topic, score: similarity(questionEmbedding, topicEmbeddings[i]) }))
      .sort((a, b) => b.score - a.score);
  } catch (error) {
    ready = null; // so the next try downloads again
    throw error;
  }
}
