const BAD_WORDS = ['spam', 'abuse', 'hate', 'badword', 'idiot', 'stupid'];

export function filterChatMessage(text) {
  let filtered = text;
  for (const word of BAD_WORDS) {
    const regex = new RegExp(word, 'gi');
    filtered = filtered.replace(regex, '*'.repeat(word.length));
  }
  return filtered.trim();
}

export function isChatAllowed(text) {
  return text && text.trim().length > 0 && text.length <= 500;
}
