import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '../../types';
import { SupabaseService } from '../../services/supabaseService';
import { useStudy } from '../../context/StudyContext';
import { Send, Code } from 'lucide-react';

interface RoomChatProps {
  roomId: string;
}

export const RoomChat: React.FC<RoomChatProps> = ({ roomId }) => {
  const { user } = useStudy();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isCodeMode, setIsCodeMode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initial load and Realtime channel subscription
  useEffect(() => {
    let isMounted = true;

    // Fetch historical room messages
    SupabaseService.fetchMessages(roomId).then((initialMsgs) => {
      if (isMounted) {
        setMessages(initialMsgs);
      }
    });

    // Subscribe to Supabase Realtime channel for live messages
    const unsubscribe = SupabaseService.subscribeToRoomMessages(roomId, (newMsg) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === newMsg.id)) return prev;
        return [...prev, newMsg];
      });
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [roomId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const textToSend = inputText.trim();
    const codeMode = isCodeMode;
    setInputText('');
    setIsCodeMode(false);

    const sentMsg = await SupabaseService.sendMessage(roomId, textToSend, codeMode, undefined, user);
    setMessages((prev) => {
      if (prev.some((m) => m.id === sentMsg.id)) return prev;
      return [...prev, sentMsg];
    });
  };

  return (
    <div
      className="glass-card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '520px',
        overflow: 'hidden'
      }}
    >
      {/* Chat Header */}
      <div
        style={{
          padding: '1rem 1.25rem',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span className="live-pulse"></span>
          <h4 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>Room Live Chat</h4>
        </div>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          {messages.length} messages
        </span>
      </div>

      {/* Messages Feed */}
      <div
        style={{
          flex: 1,
          padding: '1rem',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem'
        }}
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              display: 'flex',
              gap: '0.75rem',
              alignItems: 'flex-start'
            }}
          >
            <img
              src={msg.senderAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
              alt={msg.senderName}
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                objectFit: 'cover',
                flexShrink: 0
              }}
            />
            <div style={{ flex: 1 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  marginBottom: '0.2rem'
                }}
              >
                <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>{msg.senderName}</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{msg.timestamp}</span>
              </div>

              {msg.isCodeSnippet ? (
                <div
                  style={{
                    backgroundColor: 'rgba(0, 0, 0, 0.4)',
                    border: '1px solid var(--border-subtle)',
                    padding: '0.6rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '0.85rem',
                    color: '#38bdf8',
                    overflowX: 'auto',
                    marginTop: '0.25rem'
                  }}
                >
                  <code>{msg.content}</code>
                </div>
              ) : (
                <div
                  style={{
                    fontSize: '0.9rem',
                    lineHeight: 1.5,
                    color: 'var(--text-primary)',
                    backgroundColor: 'var(--bg-tertiary)',
                    padding: '0.55rem 0.85rem',
                    borderRadius: 'var(--radius-md)',
                    display: 'inline-block',
                    maxWidth: '90%'
                  }}
                >
                  {msg.content}
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input Box */}
      <form
        onSubmit={handleSend}
        style={{
          padding: '0.75rem 1rem',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem',
          backgroundColor: 'var(--bg-secondary)'
        }}
      >
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <input
            type="text"
            placeholder={isCodeMode ? 'Paste code snippet...' : 'Discuss formulas, questions, or solutions...'}
            className="input-control"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            style={{
              fontFamily: isCodeMode ? 'JetBrains Mono, monospace' : 'inherit',
              fontSize: '0.9rem'
            }}
          />

          <button
            type="button"
            onClick={() => setIsCodeMode(!isCodeMode)}
            className={`btn btn-sm ${isCodeMode ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.65rem' }}
            title="Toggle Code Snippet Mode"
            aria-label="Toggle Code Snippet"
          >
            <Code size={16} />
          </button>

          <button type="submit" className="btn btn-primary" style={{ padding: '0.65rem 1rem' }}>
            <Send size={16} />
          </button>
        </div>
      </form>
    </div>
  );
};
