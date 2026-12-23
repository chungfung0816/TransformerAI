// Invite links: share your subjects and free times without a server.
//
// Everything is written in the link itself, after the "#". For example:
//   index.html#friend=Sam&tag=k3x9qa&subjects=0,1&times=2,4
// The numbers are positions in SUBJECTS and ALL_TIMES, which keeps the link short.
// If you reorder those lists in data.js, links that were already sent will be wrong.
// Browsers do not send the part after "#" to the website's server.

const ALL_TIMES = DAYS.flatMap((day) => PARTS.map((part) => `${day} ${part}`));
const MAX_NAME = 14; // same as the name box in index.html

function makeInviteLink(person) {
  const details = new URLSearchParams({
    friend: person.name,
    tag: person.tag,
    subjects: person.subjects.map((subject) => SUBJECTS.indexOf(subject)),
    times: person.times.map((time) => ALL_TIMES.indexOf(time)),
  });
  return location.href.split(/[?#]/)[0] + "#" + details;
}

// The message a student sends. It asks for a link back, because each link works one way.
function makeInviteMessage(person) {
  return `Study with me on StudyOrbit! Open my link:\n${makeInviteLink(person)}\n\n`
    + "Then add your name, subjects and free times there, and send me your link back.";
}

// Turns "0,1,1,99" back into names, ignoring repeats and anything not in the list.
function readList(text, list) {
  const positions = (text ?? "").match(/\d+/g) ?? [];
  return list.filter((item, index) => positions.includes(String(index)));
}

// Returns the friend in a link, or null if there is no complete invite link.
// The text can be a whole message, so this looks for the link inside it.
// Anyone can edit a link, so every part is checked before it is used.
function readInviteLink(text) {
  const link = text.match(/#(friend=[^\s<>"]+)/);
  if (!link) return null;
  const details = new URLSearchParams(link[1]);
  const friend = {
    name: (details.get("friend") ?? "").trim().slice(0, MAX_NAME),
    tag: details.get("tag") ?? "",
    subjects: readList(details.get("subjects"), SUBJECTS),
    times: readList(details.get("times"), ALL_TIMES),
    canHelpWith: [],
    isFriend: true,
  };
  const complete = friend.name && /^[a-z0-9]{1,12}$/.test(friend.tag) && friend.subjects.length && friend.times.length;
  return complete ? friend : null;
}
