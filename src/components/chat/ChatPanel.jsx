import React, { useEffect, useRef, useState } from 'react';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { MessageSquare, Send } from 'lucide-react';

export const ChatPanel = ({ title = 'Messages', emptyHint = 'Book a session to start messaging.' }) => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const fetchConversations = async () => {
    try {
      const { data } = await API.get('/messages/conversations');
      const list = data.conversations || [];
      setConversations(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (conversationId) => {
    if (!conversationId) return;
    try {
      const { data } = await API.get(`/messages/${conversationId}`);
      setMessages(data.messages || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (!activeConv?.conversationId) return;
    fetchMessages(activeConv.conversationId);
    const interval = setInterval(() => {
      fetchMessages(activeConv.conversationId);
      fetchConversations();
    }, 4000);
    return () => clearInterval(interval);
  }, [activeConv?.conversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !activeConv?.partner?._id) return;
    setSending(true);
    try {
      const { data } = await API.post('/messages', {
        receiverId: activeConv.partner._id,
        text: text.trim()
      });
      setMessages((prev) => [...prev, data.message]);
      setText('');
      fetchConversations();
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage />;

  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-[#181818]">{title}</h1>
      </div>

      <div className="flex-1 bg-white border border-[#DCDCDC] rounded-3xl shadow-sm overflow-hidden flex min-h-0">
        {/* Left Sidebar: Conversations */}
        <div className="w-72 md:w-80 border-r border-[#EEEEEC] flex flex-col bg-[#FAFAFA] shrink-0">
          <div className="p-4 border-b border-[#EEEEEC] text-xs font-semibold text-[#555555] uppercase tracking-wider">
            Conversations
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-[#EEEEEC]">
            {conversations.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#858585]">{emptyHint}</div>
            ) : (
              conversations.map((conv) => {
                const isActive = activeConv?.conversationId === conv.conversationId;
                return (
                  <button
                    key={conv.conversationId}
                    onClick={() => setActiveConv(conv)}
                    className={`w-full text-left p-4 flex items-center gap-3 transition-colors ${
                      isActive ? 'bg-white border-l-4 border-[#202020]' : 'hover:bg-white/70'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-[#202020] text-white flex items-center justify-center font-bold text-sm shrink-0">
                      {conv.partner?.name?.charAt(0).toUpperCase() || '?'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#181818] truncate">{conv.partner?.name}</p>
                        {conv.unreadCount > 0 && (
                          <span className="bg-[#202020] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#858585] truncate mt-0.5">
                        {conv.lastMessage || 'No messages yet'}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Window: Active Chat */}
        <div className="flex-1 flex flex-col min-w-0 bg-white">
          {!activeConv ? (
            <div className="flex-1 flex flex-col items-center justify-center text-[#858585] p-8 text-center">
              <MessageSquare size={32} className="mb-3 opacity-40" />
              <p className="text-sm font-medium">Select a conversation to start chatting</p>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="px-6 py-4 border-b border-[#EEEEEC] flex items-center gap-3 bg-white">
                <div className="w-9 h-9 rounded-full bg-[#EEEEEC] text-[#202020] flex items-center justify-center font-bold text-sm">
                  {activeConv.partner?.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-bold text-[#181818]">{activeConv.partner?.name}</p>
                  <p className="text-xs text-[#858585] capitalize">{activeConv.partner?.role}</p>
                </div>
              </div>

              {/* Message List */}
              <div className="flex-1 overflow-y-auto p-6 space-y-3 bg-[#F6F6F4]/50">
                {messages.length === 0 ? (
                  <div className="text-center text-xs text-[#858585] py-12">
                    Say hello to {activeConv.partner?.name} to start the conversation.
                  </div>
                ) : (
                  messages.map((m) => {
                    const isMine = String(m.sender) === String(user?._id);
                    return (
                      <div key={m._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm shadow-sm ${
                            isMine
                              ? 'bg-[#202020] text-white rounded-br-sm'
                              : 'bg-white border border-[#DCDCDC] text-[#181818] rounded-bl-sm'
                          }`}
                        >
                          <p className="leading-relaxed whitespace-pre-wrap">{m.text}</p>
                          <p className={`text-[10px] mt-1 text-right ${isMine ? 'text-gray-300' : 'text-[#858585]'}`}>
                            {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              {/* Message Input */}
              <form onSubmit={handleSend} className="p-4 border-t border-[#EEEEEC] bg-white flex items-center gap-3">
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={`Message ${activeConv.partner?.name}...`}
                  className="flex-1 border border-[#DCDCDC] bg-[#F6F6F4] rounded-full px-4 py-2.5 text-sm focus:outline-none focus:border-[#202020]"
                />
                <button
                  type="submit"
                  disabled={sending || !text.trim()}
                  className="bg-[#202020] hover:bg-[#333333] disabled:opacity-40 text-white px-5 py-2.5 rounded-full text-sm font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Send size={14} /> Send
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
