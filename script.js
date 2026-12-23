// StudyOrbit: finds classmates who share your subjects AND your free times.
// Order of this file: saved choices, matching, drawing the page, asking the AI, clicks.
// The AI itself is in ai.js, and invite links are made and read in invite.js.

// ---------- Saved choices ----------

const SAVE_KEY = "studyorbit";

// What a first-time visitor sees, so the page is not empty.
let state = {
  name: "",
  subjects: ["Math", "Biology"],
  times: ["Mon Evening", "Tue Afternoon", "Wed Evening", "Sat Morning"],
  joined: [],    // ids of sample groups you joined
  myGroups: [],  // groups you started
  friends: [],   // people whose invite link you added
  tag: Math.random().toString(36).slice(2, 8), // marks your links as yours
};

try {
  const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
  if (saved) state = { ...state, ...saved };
} catch {
  // Saving can be blocked, for example in private mode. The page still works.
}

function save() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // Same as above: carry on without saving.
  }
}

// ---------- Matching ----------

// Real friends and sample classmates are matched in the same way.
function everyone() {
  return [...state.friends, ...CLASSMATES];
}

// A name is not enough to tell people apart, because two friends can share one.
function idOf(person) {
  return person.isFriend ? "friend-" + person.tag : person.name;
}

// Items that appear in both lists.
function shared(listA, listB) {
  return listA.filter((item) => listB.includes(item));
}

// A match needs at least one shared subject and one shared time.
// Shared subjects count double, because the subject is the reason to meet.
function findMatches() {
  return everyone()
    .map((person) => {
      const subjects = shared(person.subjects, state.subjects);
      const times = shared(person.times, state.times);
      return { person, subjects, times, score: subjects.length * 2 + times.length };
    })
    .filter((match) => match.subjects.length > 0 && match.times.length > 0)
    .sort((a, b) => b.score - a.score);
}

// Classmates who study this subject and are free at this time.
function whoCouldCome(subject, time) {
  return everyone()
    .filter((person) => person.subjects.includes(subject) && person.times.includes(time))
    .map((person) => person.name);
}

// ---------- Drawing the page ----------

const $ = (id) => document.getElementById(id);

// Makes an element. Text is set with textContent, so typed text can never run as code.
function make(tag, text = "", className = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}

function makeButton(text, onClick, className = "") {
  const button = make("button", text, className);
  button.type = "button";
  button.addEventListener("click", onClick);
  return button;
}

// A checkbox that adds or removes `value` from state.subjects or state.times.
function makeToggle(value, text, listName) {
  const label = make("label", "", "toggle");
  const box = document.createElement("input");
  box.type = "checkbox";
  box.value = value;
  box.checked = state[listName].includes(value);
  box.setAttribute("aria-label", value);
  box.addEventListener("change", () => {
    state[listName] = box.checked
      ? [...state[listName], value]
      : state[listName].filter((item) => item !== value);
    update();
  });
  label.append(box, make("span", text));
  return label;
}

function drawChoices() {
  $("name").value = state.name;
  $("subjects").replaceChildren(...SUBJECTS.map((subject) => makeToggle(subject, subject, "subjects")));
  $("times").replaceChildren(...DAYS.map((day) => {
    const row = make("div", "", "day");
    row.append(make("b", day), ...PARTS.map((part) => makeToggle(`${day} ${part}`, part, "times")));
    return row;
  }));
}

// One planet per classmate, made once and then moved, so CSS can animate it.
const planets = {};

function getPlanet(person) {
  const id = idOf(person);
  if (!planets[id]) {
    const color = person.isFriend ? "friend" : `color-${CLASSMATES.indexOf(person) % 4}`;
    planets[id] = makeButton("", () => showMatch(id), `planet ${color}`);
    planets[id].append(make("i"), make("span"));
    $("orbit").append(planets[id]);
  }
  planets[id].children[0].textContent = [...person.name][0];
  planets[id].children[1].textContent = person.name;
  return planets[id];
}

function drawOrbit(matches) {
  $("you").textContent = state.name || "You";
  Object.values(planets).forEach((planet) => planet.classList.add("away"));

  matches.forEach((match, index) => {
    // More shared times means a smaller orbit (distance is a % of the orbit's width).
    let distance = 44;
    if (match.times.length >= 2) distance = 34;
    if (match.times.length >= 4) distance = 24;

    // Share the full circle evenly, so no two planets sit at the same angle.
    const angle = (index * 360 / matches.length - 60) * Math.PI / 180;
    const planet = getPlanet(match.person);
    planet.style.left = 50 + distance * Math.cos(angle) + "%";
    planet.style.top = 50 + distance * Math.sin(angle) + "%";
    planet.classList.remove("away");
  });

  const count = matches.length;
  const friendNote = matches.some((match) => match.person.isFriend) ? " White planets are your friends." : "";
  $("summary").textContent = count === 0
    ? "Nobody in your orbit yet. Add a subject or a free time."
    : `${count} ${count === 1 ? "classmate" : "classmates"} in your orbit. Tap a planet for details.${friendNote}`;
}

// A person's name, with a "Friend" label for real people.
function makeName(person, tag) {
  const name = make(tag, person.name);
  if (person.isFriend) name.append(" ", make("small", "Friend", "badge"));
  return name;
}

function drawMatches(matches) {
  const cards = matches.map((match) => {
    const card = make("article", "", "match");
    card.id = "match-" + idOf(match.person);
    card.tabIndex = -1;
    card.append(
      makeName(match.person, "h3"),
      make("p", match.subjects.join(", "), "subject"),
      make("p", "Both free: " + match.times.join(", ")),
      makeButton("Plan a group", () => planGroup(match.subjects[0], match.times[0])),
    );
    return card;
  });
  if (cards.length === 0) cards.push(make("p", "No matches yet. Try adding another subject or free time above."));
  $("match-list").replaceChildren(...cards);
}

function makeGroupRow(group, members, buttonText, onClick) {
  const row = make("article", "", "group");
  const text = make("div");
  text.append(
    make("h3", group.subject),
    make("p", `${group.time}, ${group.place}`),
    make("p", "Members: " + members.join(", ")),
  );
  row.append(text, makeButton(buttonText, onClick));
  return row;
}

function drawGroups() {
  const mine = [
    ...state.myGroups.map((group) => makeGroupRow(group, ["You"], "Delete", () => {
      state.myGroups = state.myGroups.filter((other) => other.id !== group.id);
      update();
    })),
    ...SAMPLE_GROUPS.filter((group) => state.joined.includes(group.id))
      .map((group) => makeGroupRow(group, ["You", ...group.members], "Leave", () => {
        state.joined = state.joined.filter((id) => id !== group.id);
        update();
      })),
  ];
  if (mine.length === 0) mine.push(make("p", "You have not joined a group yet."));
  $("my-groups").replaceChildren(...mine);

  const open = SAMPLE_GROUPS
    .filter((group) => !state.joined.includes(group.id))
    .filter((group) => state.subjects.includes(group.subject) && state.times.includes(group.time))
    .map((group) => makeGroupRow(group, group.members, "Join", () => {
      state.joined = [...state.joined, group.id];
      update();
    }));
  if (open.length === 0) open.push(make("p", "No other groups fit your choices right now. You can start one."));
  $("open-groups").replaceChildren(...open);
}

// Fills a dropdown but keeps the current choice if it is still there.
function fillSelect(select, options) {
  const current = select.value;
  select.replaceChildren(...options.map((option) => new Option(option)));
  if (options.includes(current)) select.value = current;
}

function drawGroupForm() {
  fillSelect($("group-subject"), SUBJECTS.filter((subject) => state.subjects.includes(subject)));
  fillSelect($("group-time"), ALL_TIMES.filter((time) => state.times.includes(time)));
  drawGroupHint();
}

function drawGroupHint() {
  const subject = $("group-subject").value;
  const time = $("group-time").value;
  const names = whoCouldCome(subject, time);
  if (!subject || !time) {
    $("group-hint").textContent = "Pick a subject and a free time at the top first.";
  } else if (names.length === 0) {
    $("group-hint").textContent = "No classmates are free for this one. Try another time.";
  } else {
    $("group-hint").textContent = "Free then: " + names.join(", ");
  }
}

// Friends can only open links made on a public website.
function isPublicAddress() {
  return location.protocol === "https:" && !location.hostname.endsWith(".github.dev");
}

// Shows exactly what the invite link contains. The link needs all three parts.
function drawInvite() {
  const parts = { "display name": state.name, subjects: state.subjects.join(", "), "free times": state.times.join(", ") };
  $("link-preview").replaceChildren(...Object.entries(parts).flatMap(([label, value]) =>
    [make("dt", label), make("dd", value || "Not chosen yet")]));

  const missing = Object.keys(parts).filter((label) => !parts[label]);
  const complete = missing.length === 0;
  $("need-details").hidden = complete;
  $("missing").textContent = `Your link is almost ready. First add your ${new Intl.ListFormat("en").format(missing)} at the top of the page.`;
  $("my-invite").hidden = !complete;
  $("my-message").value = complete ? makeInviteMessage(state) : "";
  $("copy-status").textContent = "";
  $("address-warning").textContent = isPublicAddress() ? ""
    : "This is a test copy of the site, so friends can't open this link. Copy the message from your public website instead.";
}

function drawFriends() {
  const inOrbit = findMatches().map((match) => idOf(match.person));
  const rows = state.friends.map((friend) => {
    const row = make("article", "", "group");
    const text = make("div");
    text.append(make("h4", friend.name), make("p", friend.subjects.join(", ")), make("p", "Free: " + friend.times.join(", ")));
    if (inOrbit.includes(idOf(friend))) {
      const link = make("a", "See them in your orbit");
      link.href = "#orbit";
      text.append(link);
    } else {
      text.append(make("p", "Not in your orbit yet: you need a subject and a free time in common."));
    }
    row.append(text, makeButton("Remove", () => {
      state.friends = state.friends.filter((other) => other.tag !== friend.tag);
      $("friend-status").textContent = `${friend.name} was removed.`;
      update();
    }));
    return row;
  });
  if (rows.length === 0) rows.push(make("p", "No friends added yet."));
  $("friends").replaceChildren(...rows);
}

// Called after every change: save, then redraw everything that depends on it.
function update() {
  save();
  const matches = findMatches();
  drawOrbit(matches);
  drawMatches(matches);
  drawGroups();
  drawGroupForm();
  drawInvite();
  drawFriends();
}

// ---------- Asking the AI ----------

const EXAMPLES = [
  "My function keeps calling itself and never stops",
  "Why do I have brown eyes if both parents have blue?",
  "I freeze when I have to talk to a native Spanish speaker",
];

// One column per topic: how close it is, and which classmates can help.
function makeTopicCard(topic) {
  const card = make("article", "", "topic");
  const bar = make("div", "", "bar");
  bar.append(make("div"));
  bar.firstChild.style.width = Math.max(0, topic.score) * 100 + "%";
  card.append(make("h3", topic.name), make("p", `${topic.subject}, similarity ${topic.score.toFixed(2)}`), bar);

  // Links don't say which topics a friend knows, so friends appear if they study the subject.
  const helpers = everyone().filter((person) =>
    person.isFriend ? person.subjects.includes(topic.subject) : person.canHelpWith.includes(topic.name));
  helpers.forEach((person) => {
    const times = shared(person.times, state.times);
    const row = make("div", "", "helper");
    row.append(makeName(person, "b"));
    if (times.length > 0) {
      row.append(
        make("p", "Both free: " + times.join(", ")),
        makeButton("Plan a group", () => planGroup(topic.subject, times[0])),
      );
    } else {
      row.append(make("p", "No shared free time yet"));
    }
    card.append(row);
  });
  return card;
}

async function askAI() {
  const question = $("question").value.trim();
  if (!question) return;
  $("ask-button").disabled = true;
  $("ask-results").replaceChildren();
  $("ask-status").textContent = "Thinking...";

  try {
    const topics = await rankTopics(question, (percent) => {
      $("ask-status").textContent = `Downloading the AI model: ${percent}%`;
    });
    $("ask-status").textContent = topics[0].score < NOT_SURE
      ? "The AI is not sure about this one. These are the closest topics it knows."
      : "Closest topics, best first. Pick the one that fits.";
    $("ask-results").replaceChildren(...topics.slice(0, 3).map(makeTopicCard));
  } catch (error) {
    console.error(error);
    $("ask-status").textContent = "The AI could not load. Check your internet connection and try again. Everything else still works.";
  }
  $("ask-button").disabled = false;
}

// ---------- Clicks and typing ----------

function showMatch(id) {
  const card = $("match-" + id);
  card.scrollIntoView({ block: "center" });
  card.focus({ preventScroll: true });
}

function planGroup(subject, time) {
  // The AI can suggest a subject you have not picked yet, so add it first.
  if (!state.subjects.includes(subject)) {
    state.subjects = [...state.subjects, subject];
    drawChoices();
    update();
  }
  $("group-subject").value = subject;
  $("group-time").value = time;
  drawGroupHint();
  $("new-group").scrollIntoView({ block: "center" });
  $("group-place").focus({ preventScroll: true });
}

$("name").addEventListener("input", () => {
  state.name = $("name").value.trim();
  update();
});

$("ask-form").addEventListener("submit", (event) => {
  event.preventDefault(); // stay on this page
  askAI();
});

$("examples").append(...EXAMPLES.map((example) => makeButton(example, () => {
  $("question").value = example;
  if (!$("ask-button").disabled) askAI();
})));

$("clear").addEventListener("click", () => {
  state.subjects = [];
  state.times = [];
  drawChoices();
  update();
});

// Adds the friend in a link, or replaces them if they sent a newer link.
function addFriend(text) {
  const friend = readInviteLink(text);
  let message;
  if (!friend) {
    message = "There is no friend's link in that text. Ask your friend to fill in their details here, click Copy message, and send it to you.";
  } else if (friend.tag === state.tag) {
    message = "This is your own link, so it goes to your friend. In this box, paste the link your friend sends to you.";
  } else {
    state.friends = [...state.friends.filter((other) => other.tag !== friend.tag), friend];
    update();
    message = `${friend.name} was added. If you haven't sent them your link yet, do step 1, so they can see you too.`;
  }
  $("friend-status").textContent = message;
  return friend !== null && friend.tag !== state.tag;
}

// Runs when the page is opened from an invite link.
function openInvite() {
  if (!location.hash.startsWith("#friend=")) return;
  addFriend(location.hash);
  // Clean the address, so reloading does not add a friend you removed.
  history.replaceState(null, "", location.pathname);
  $("friend-status").scrollIntoView({ block: "center" });
}
window.addEventListener("hashchange", openInvite);

$("add-friend").addEventListener("submit", (event) => {
  event.preventDefault(); // stay on this page
  if (addFriend($("friend-link").value)) $("friend-link").value = "";
});

// A pretend friend, so you can try step 2 alone. They share your choices, so they always match.
$("practice").addEventListener("click", () => {
  $("friend-link").value = makeInviteLink({
    name: "Practice Pal",
    tag: "practice",
    subjects: state.subjects.length ? state.subjects.slice(0, 2) : [SUBJECTS[0]],
    times: state.times.length ? state.times.slice(0, 2) : [ALL_TIMES[0]],
  });
  $("friend-status").textContent = "This is a link from a pretend friend. Now click Add friend.";
});

$("fill-details").addEventListener("click", () => {
  $("name").scrollIntoView({ block: "center" });
  $("name").focus({ preventScroll: true });
});

$("copy-message").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("my-message").value);
    $("copy-status").textContent = "Copied. Now paste it in a chat with your friend.";
  } catch {
    $("my-message").select();
    $("copy-status").textContent = "Your browser blocked copying. The message is selected, so copy it yourself.";
  }
});

$("group-subject").addEventListener("change", drawGroupHint);
$("group-time").addEventListener("change", drawGroupHint);

$("new-group").addEventListener("submit", (event) => {
  event.preventDefault(); // stay on this page
  const place = $("group-place").value.trim();
  if (!place) return;
  state.myGroups = [...state.myGroups, {
    id: "my" + Date.now(),
    subject: $("group-subject").value,
    time: $("group-time").value,
    place,
  }];
  $("group-place").value = "";
  update();
  $("groups").scrollIntoView();
});

drawChoices();
update();
openInvite();
