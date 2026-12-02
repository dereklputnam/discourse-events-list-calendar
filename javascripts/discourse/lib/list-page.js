// Custom Topic Lists pages live at /lists/<slug>. Returns the `list_pages` row
// whose slug matches the current URL.
export function findListPage(url, pages = settings.list_pages) {
  const match = /\/lists\/([^/?#]+)/.exec(url || "");
  const slug = match && decodeURIComponent(match[1]).toLowerCase();

  return (pages || []).find(
    (page) => page.slug && page.slug.trim().toLowerCase() === slug
  );
}

export function showsCalendar(page) {
  return page?.layout === "calendar";
}

export function showsSidebar(page) {
  return page?.layout === "sidebar";
}

// The text for the composer's buttons when a new topic is started from a list
// whose button has a label: "New Event" becomes "Create Event".
export function composerLabel(page) {
  if (!page?.new_button) {
    return;
  }

  const noun = (page.new_label || "").trim().replace(/^new\b\s*/i, "");
  return noun ? `Create ${noun}` : undefined;
}

// The category new topics default to on list pages: the events plugin's
// "upcoming events default category" site setting, if the user can post there.
export function eventsDefaultCategory(categoryId, categories = []) {
  const id = Number(categoryId);
  const category = id ? categories.find((c) => c.id === id) : undefined;
  return category?.canCreateTopic ? category : undefined;
}

// Tag names a new topic should start with on this list page, if the row sets any.
export function newTopicTags(page) {
  return [].concat(page?.new_tags ?? []).filter(Boolean);
}

// Starting text for a new event topic: an event block that begins at the next
// full hour and lasts an hour.
export function eventBody(timezone, now = new Date()) {
  const start = new Date(now);
  start.setHours(start.getHours() + 1, 0, 0, 0);
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, "0");
  const format = (d) =>
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;

  return `[event start="${format(start)}" end="${format(end)}" status="public" timezone="${timezone}"]\n[/event]`;
}

// Icon for the new-topic buttons on a list page. Falls back to the pen icon the
// Horizon sidebar button uses. A leading "fa-" prefix is tolerated.
export function newIcon(page) {
  return (
    (page?.new_icon || "").trim().replace(/^fa-/, "") || "far-pen-to-square"
  );
}

// Whether the calendar starts minimised: the stored choice ("1" or "0") wins,
// otherwise it starts minimised on mobile to save room.
export function calendarCollapsed(stored, mobile) {
  return stored === "1" ? true : stored === "0" ? false : !!mobile;
}

// "Smart" order for event topics: events that are upcoming or still running come
// first, soonest to furthest; then past events, most recent first; then topics
// without an event date, in their original order.
export function smartSortTopics(topics, now = Date.now()) {
  const time = (value) => {
    const ms = value ? Date.parse(value) : NaN;
    return Number.isNaN(ms) ? null : ms;
  };
  const start = (topic) => time(topic.event_starts_at);
  const end = (topic) => time(topic.event_ends_at) ?? start(topic);

  const upcoming = [];
  const past = [];
  const undated = [];

  for (const topic of topics) {
    if (start(topic) === null) {
      undated.push(topic);
    } else if (end(topic) >= now) {
      upcoming.push(topic);
    } else {
      past.push(topic);
    }
  }

  upcoming.sort((a, b) => start(a) - start(b));
  past.sort((a, b) => start(b) - start(a));

  return [...upcoming, ...past, ...undated];
}
