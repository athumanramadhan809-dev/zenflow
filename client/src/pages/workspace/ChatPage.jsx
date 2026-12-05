import React, { useState, useEffect, useCallback } from 'react';
import { useNotification } from '../../context/NotificationContext';
import { chatService } from '../../services/chatService';

function formatMessageTime(isoDate) {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function ChatPage() {
  const { showToast } = useNotification();

  const [topicType, setTopicType] = useState('Project');
  const [topicRef, setTopicRef] = useState('');
  const [text, setText] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await chatService.getMessages();
      const raw = res?.messages || [];
      setMessages(
        raw.map((m) => ({
          id: m._id || m.id,
          sender: m.senderName || 'Team Member',
          role: m.senderRole || 'Member',
          topic: m.topicRef
            ? `${m.topicType}: ${m.topicRef}`
            : m.topicType || 'Project',
          text: m.text,
          time: formatMessageTime(m.createdAt),
        }))
      );
    } catch (err) {
      showToast(
        err?.message || 'Failed to load chat history.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || sending) return;

    setSending(true);
    try {
      const res = await chatService.sendMessage({
        topicType,
        topicRef: topicRef.trim(),
        text: text.trim(),
      });

      const saved = res?.chatMessage;
      const formatted = {
        id: saved?._id || `msg-${Date.now()}`,
        sender: saved?.senderName || 'You',
        role: saved?.senderRole || 'Member',
        topic: saved?.topicRef
          ? `${saved.topicType}: ${saved.topicRef}`
          : saved?.topicType || topicType,
        text: saved?.text || text.trim(),
        time:
          formatMessageTime(saved?.createdAt) ||
          formatMessageTime(new Date().toISOString()),
      };

      setMessages((prev) => [...prev, formatted]);
      setText('');
      showToast('Message saved to database.', 'success');
    } catch (err) {
      showToast(err?.message || 'Failed to send message.', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
          Team Chat
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Collaborate with team members around projects and tasks. Messages are
          stored in MongoDB.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs flex flex-col h-115">
        <div className="flex-1 p-5 overflow-y-auto space-y-3">
          {loading ? (
            <p className="text-xs text-slate-400 text-center py-8">
              Loading chat messages from database...
            </p>
          ) : messages.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">
              No messages yet. Start a discussion about a project or task below.
            </p>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200/70 space-y-1"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      {m.sender}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#EFF6FF] text-[#1E3A8A] text-[10px] font-semibold">
                      {m.topic}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">{m.time}</span>
                </div>
                <p className="text-sm text-slate-700">{m.text}</p>
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={handleSend}
          className="p-4 border-t border-slate-200 bg-white rounded-b-xl space-y-2.5"
        >
          <div className="flex flex-wrap gap-2">
            <select
              value={topicType}
              onChange={(e) => setTopicType(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              <option value="Project">Project</option>
              <option value="Task">Task</option>
            </select>

            <input
              type="text"
              value={topicRef}
              onChange={(e) => setTopicRef(e.target.value)}
              placeholder="Project or task name (optional)..."
              className="flex-1 min-w- border border-slate-300 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              required
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write a message about a project or task..."
              className="flex-1 border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            <button
              type="submit"
              disabled={sending}
              className="px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1E3A8A] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold uppercase tracking-wider transition cursor-pointer"
            >
              {sending ? 'Sending...' : 'Send'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}