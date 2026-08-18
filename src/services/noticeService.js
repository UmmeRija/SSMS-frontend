import { apiClient } from './apiClient';

export async function listNotices() {
  const data = await apiClient.get('/api/notice/all');
  return (data.notices || []).sort((a, b) => {
    if ((a.pinned || false) !== (b.pinned || false)) return a.pinned ? -1 : 1;
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  });
}

export async function createNotice({ title, body, category, pinned }) {
  const data = await apiClient.post('/api/notice/create', {
    title,
    body,
    content: body,
    category: category || 'General',
    type: category || 'normal',
    pinned: !!pinned,
    isActive: true,
    priority: pinned ? 'high' : 'medium',
  });
  return data.notice || null;
}

export async function deleteNotice(noticeId) {
  const id = noticeId?._id || noticeId?.id || noticeId;
  if (!id) return null;
  const data = await apiClient.delete(`/api/notice/delete/${id}`);
  return data;
}

export function listPolls() {
  return [];
}

export function voteInPoll(pollId, optionId, userId) {
  return { pollId, optionId, userId };
}
