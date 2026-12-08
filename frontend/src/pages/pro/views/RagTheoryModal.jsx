import { useState } from 'react';
import { Send, X, CheckCircle, BookOpen, Sparkles } from 'lucide-react';
import { supabase } from '../../../lib/supabase';

const BACKEND_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function cleanPlainEnglish(text) {
  if (!text) return '';
  return text
    .replace(/#{1,6}\s*/g, '')
    .replace(/\*\*/g, '')
    .replace(/\*/g, '-')
    .replace(/`/g, '')
    .trim();
}

function resolveTrack(zoneObj, taskId) {
  if (zoneObj?.track) return zoneObj.track;
  const idStr = String(taskId || zoneObj?.id || '');
  if (idStr.startsWith('ml_')) return 'ml_engineer';
  if (idStr.startsWith('ai_')) return 'ai_researcher';
  return 'data_scientist';
}

export default function RagTheoryModal({ zone, onClose, onComplete }) {
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      text: `Welcome to ${zone.title}! Read the core summary above or ask me any question about this topic before starting your Python lab.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [completing, setCompleting] = useState(false);

  const sendQuery = async (queryText) => {
    const userMsg = queryText.trim();
    if (!userMsg || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch(`${BACKEND_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Topic: ${zone.title}. Question: ${userMsg}. Please explain in simple, plain English with a short Python example if helpful, without markdown symbols.`,
          zoneId: zone.id,
          taskId: zone.taskId,
        }),
      });

      const data = await response.json();
      if (data.success && data.data?.reply) {
        setMessages((prev) => [
          ...prev,
          { role: 'ai', text: cleanPlainEnglish(data.data.reply) },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: 'ai', text: 'Could not fetch answer right now. Please try again.' },
        ]);
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: 'ai', text: 'Connection to RAG tutor failed. Check if backend is running.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

const handleMarkComplete = async () => {
    if (completing) return;
    setCompleting(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const progressKey = zone.taskId || String(zone.id);
      const trackValue = zone?.track === 'kids' ? 'kids' : 'pro';

      if (session?.user && progressKey) {
        const { error } = await supabase
          .from('user_task_progress')
          .upsert(
            {
              user_id: session.user.id,
              task_id: progressKey,
              track: trackValue,
              passed: true,
              best_score: 1.0,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'user_id,task_id' }
          );

        if (error) throw error;
        window.dispatchEvent(new Event('eduai-elo-updated'));
      }
    } catch (err) {
      console.error('Failed saving theory progress:', err);
    } finally {
      setCompleting(false);
      onComplete?.(zone.id);
    }
  };

  const quickPrompts = [
    `Explain ${zone.title} in simple words`,
    `Give me a real-world Python example of ${zone.title}`,
    `What are the key interview questions on ${zone.title}?`,
  ];

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.82)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: 16,
      }}
    >
      <div
        style={{
          background: '#0D0F12',
          width: '100%',
          maxWidth: '660px',
          height: '85vh',
          maxHeight: '680px',
          borderRadius: 14,
          border: '1px solid #1E2028',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '15px 20px',
            borderBottom: '1px solid #1E2028',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: '#141719',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <BookOpen size={18} color="#4F8EF7" />
            <div>
              <h3 style={{ margin: 0, color: '#F1F3F5', fontSize: 15, fontWeight: 700 }}>
                {zone.title}
              </h3>
              <span style={{ fontSize: 11, color: '#6B7280' }}>
                RAG Theory & Concept Guide · {zone.xp || 200} XP
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#6C7086', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Syllabus Summary Card */}
        {zone.summary && (
          <div
            style={{
              margin: '14px 20px 0',
              padding: '12px 14px',
              background: 'rgba(79,142,247,0.08)',
              border: '1px solid rgba(79,142,247,0.22)',
              borderRadius: 10,
            }}
          >
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: '#4F8EF7',
                textTransform: 'uppercase',
                marginBottom: 4,
              }}
            >
              Core Syllabus Note
            </div>
            <p style={{ margin: 0, fontSize: 12.5, color: '#CDD6F4', lineHeight: 1.6 }}>
              {zone.summary}
            </p>
            {zone.keyTopics && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                {zone.keyTopics.map((topic, idx) => (
                  <span
                    key={idx}
                    style={{
                      fontSize: 10.5,
                      padding: '2px 8px',
                      borderRadius: 99,
                      background: '#1A1D21',
                      color: '#9CA3AF',
                      border: '1px solid #252830',
                    }}
                  >
                    • {topic}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Chat Area */}
        <div
          style={{
            flex: 1,
            padding: '16px 20px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          {messages.map((msg, i) => (
            <div
              key={i}
              style={{
                alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '85%',
              }}
            >
              <div
                style={{
                  background: msg.role === 'user' ? '#4F8EF7' : '#1A1D21',
                  border: msg.role === 'user' ? 'none' : '1px solid #252830',
                  color: '#F1F3F5',
                  padding: '10px 14px',
                  borderRadius: 10,
                  fontSize: '13px',
                  lineHeight: '1.65',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ color: '#A78BFA', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={13} /> AI Tutor is generating explanation...
            </div>
          )}
        </div>

        {/* Quick Prompts */}
        <div
          style={{
            padding: '0 20px 10px',
            display: 'flex',
            gap: 6,
            overflowX: 'auto',
          }}
        >
          {quickPrompts.map((q, idx) => (
            <button
              key={idx}
              onClick={() => sendQuery(q)}
              style={{
                background: '#141719',
                border: '1px solid #252830',
                color: '#9CA3AF',
                fontSize: 11,
                padding: '5px 10px',
                borderRadius: 99,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {q}
            </button>
          ))}
        </div>

        {/* Action Area */}
        <div style={{ padding: '14px 20px', borderTop: '1px solid #1E2028', background: '#141719' }}>
          <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendQuery(input)}
              placeholder="Ask the RAG AI Tutor about formulas, logic, or examples..."
              style={{
                flex: 1,
                background: '#0A0B0E',
                border: '1px solid #252830',
                color: '#fff',
                padding: '10px 14px',
                borderRadius: 8,
                outline: 'none',
                fontSize: 13,
              }}
            />
            <button
              onClick={() => sendQuery(input)}
              style={{
                background: '#4F8EF7',
                border: 'none',
                padding: '0 16px',
                borderRadius: 8,
                color: '#fff',
                cursor: 'pointer',
              }}
            >
              <Send size={16} />
            </button>
          </div>

          <button
            onClick={handleMarkComplete}
            disabled={completing}
            style={{
              width: '100%',
              background: '#34D399',
              border: 'none',
              padding: '11px',
              borderRadius: 8,
              color: '#000',
              fontWeight: 700,
              fontSize: 13,
              cursor: completing ? 'not-allowed' : 'pointer',
              opacity: completing ? 0.7 : 1,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <CheckCircle size={17} />{' '}
            {completing ? 'Saving Theory Progress...' : 'Mark Theory Complete & Open Python Sandbox'}
          </button>
        </div>
      </div>
    </div>
  );
}

