import { getCollection, updateCollection } from '../data/db';
import { makeId } from '../utils/id';

export function listNotices() {
  return getCollection('notices').sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
}

export function createNotice({ title, body, category, pinned }) {
  const notice = { id: makeId('n'), title, body, category, pinned: !!pinned, createdAt: new Date().toISOString() };
  updateCollection('notices', (rows) => [notice, ...rows]);
  return notice;
}

export function deleteNotice(noticeId) {
  updateCollection('notices', (rows) => rows.filter((n) => n.id !== noticeId));
}

export function listPolls() {
  return getCollection('polls');
}

export function voteInPoll(pollId, optionId, userId) {
  updateCollection('polls', (rows) =>
    rows.map((p) => {
      if (p.id !== pollId || p.votesBy.includes(userId)) return p;
      return {
        ...p,
        votesBy: [...p.votesBy, userId],
        options: p.options.map((o) => (o.id === optionId ? { ...o, votes: o.votes + 1 } : o)),
      };
    })
  );
}
