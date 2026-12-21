import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, Square, Volume2 } from 'lucide-react';
import { chatWithAssistant, getMessages } from '../services/assistant.service';
import { startListening, speakText } from '../services/voice.service';
import { useAppContext } from '../context/AppContext';
import DataTable from '../components/DataTable';
import ConfirmationCard from '../components/ConfirmationCard';

const stripMarkdown = (text) => {
  if (!text) return '';
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1') // Bold
    .replace(/\*(.*?)\*/g, '$1')     // Italic
    .replace(/__(.*?)__/g, '$1')     // Underline
    .replace(/#(.*?)(\n|$)/g, '$1$2') // Headers
    .replace(/`(.*?)`/g, '$1')       // Code
    .replace(/\[(.*?)\]\(.*?\)/g, '$1') // Links
    .replace(/:[a-zA-Z0-9_-]+:/g, '') // Remove emoji shortcodes if any
    .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, ''); // Remove unicode emojis so it doesn't try to read them weirdly
};

const ChatScreen = () => {
  const { language, activeConversationId, setActiveConversationId } = useAppContext();
  const [messages, setMessages] = useState([{
    id: 'welcome',
    role: 'ai',
    content: "Hi, I'm Baap AI ✨\nHow can I help you today?",
  }]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    if (activeConversationId) {
      setIsLoading(true);
      getMessages(activeConversationId)
        .then(res => {
          if (res.success && res.data.length > 0) {
            const formattedHistory = res.data.map(m => ({
              id: m.id,
              role: m.role,
              content: m.content
            }));
            setMessages(formattedHistory);
          }
        })
        .catch(err => console.error("Error fetching history:", err))
        .finally(() => setIsLoading(false));
    } else {
      setMessages([{
        id: 'welcome',
        role: 'ai',
        content: "Hi, I'm Baap AI ✨\nHow can I help you today?",
      }]);
    }
  }, [activeConversationId]);

  const handleSend = async (text = input) => {
    if (!text.trim()) return;

    const userMsg = { id: Date.now().toString(), role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const data = await chatWithAssistant(activeConversationId, text, language);
      if (data && data.success) {
        if (!activeConversationId) {
          setActiveConversationId(data.data.conversationId);
        }
        setMessages(prev => [...prev, {
          id: data.data.messageId || Date.now().toString(),
          role: 'ai',
          content: data.data.response
        }]);

        // Auto speak the response
        setIsSpeaking(true);
        speakText(stripMarkdown(data.data.response), data.data.language || language, () => {
          setIsSpeaking(false);
        });

      } else {
        throw new Error(data.error || 'Unknown error');
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'ai',
        content: "Sorry, I'm having trouble connecting to the server.",
        isError: true
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmTool = async (msgId, tool, params) => {
    setMessages(prev => prev.map(m => m.id === msgId ? { ...m, component: { ...m.component, confirmed: true } } : m));
    setIsLoading(true);

    try {
      const data = await chatWithAssistant(activeConversationId, '', language, { tool, params });
      if (data && data.success) {
        setMessages(prev => [...prev, {
          id: data.data.messageId || Date.now().toString(),
          role: 'ai',
          content: data.data.response,
          component: data.data.component
        }]);
        setIsSpeaking(true);
        speakText(stripMarkdown(data.data.response), data.data.language || language, () => setIsSpeaking(false));
      }
    } catch (error) {
      console.error('Confirmation error:', error);
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'ai', content: "Error confirming request.", isError: true }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelTool = (msgId) => {
    setMessages(prev => prev.map(m => m.id === msgId ? { ...m, component: { ...m.component, confirmed: true } } : m));
    setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', content: 'Action cancelled.' }]);
    handleSend('Cancel the action.');
  };

  const toggleListening = () => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    setIsListening(true);
    setInput(''); // Clear input for fresh dictation

    recognitionRef.current = startListening(
      (final, interim) => {
        setInput(final || interim);
        if (final) {
          setIsListening(false);
          handleSend(final);
        }
      },
      (err) => {
        console.error("Listening error", err);
        setIsListening(false);
      },
      () => {
        setIsListening(false);
      },
      language
    );
  };

  const playMessage = (text) => {
    setIsSpeaking(true);
    speakText(stripMarkdown(text), language, () => {
      setIsSpeaking(false);
    });
  };

  return (
    <div className="flex flex-col h-full relative">
      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-32">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-3 rounded-2xl group relative ${msg.role === 'user'
                ? 'bg-[var(--primary)] text-white rounded-br-none'
                : 'bg-[var(--card)] border border-[var(--border)] rounded-bl-none shadow-sm'
              } ${msg.isError ? 'border-red-500 text-red-500' : ''}`}>
              {msg.role === 'ai' && (
                <div className="text-xs text-gray-500 mb-2 flex justify-between items-center">
                  <span className="flex items-center gap-1">✨ Baap AI</span>
                  {!msg.isError && (
                    <button onClick={() => playMessage(msg.content)} className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-[var(--background)] rounded">
                      <Volume2 size={14} />
                    </button>
                  )}
                </div>
              )}
              <div className="whitespace-pre-wrap leading-relaxed text-[15px]">{msg.content}</div>

              {msg.component && msg.component.type === 'DataTable' && (
                <div className="mt-4"><DataTable data={msg.component.data} /></div>
              )}

              {msg.component && msg.component.type === 'ConfirmationCard' && !msg.component.confirmed && (
                <ConfirmationCard
                  tool={msg.component.tool}
                  params={msg.component.params}
                  onConfirm={(tool, params) => handleConfirmTool(msg.id, tool, params)}
                  onCancel={() => handleCancelTool(msg.id)}
                />
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-[var(--card)] border border-[var(--border)] p-4 rounded-2xl rounded-bl-none shadow-sm flex items-center gap-2">
              <span className="animate-pulse">✨</span> Thinking...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-[var(--background)] via-[var(--background)] to-transparent pt-10">
        <div className="max-w-3xl mx-auto flex items-end gap-2 relative">
          <div className="flex-1 bg-[var(--card)] border border-[var(--border)] rounded-3xl p-2 flex items-center shadow-lg focus-within:ring-2 focus-within:ring-[var(--primary)] transition-all">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Type your message..."
              className="flex-1 bg-transparent border-none outline-none resize-none max-h-32 min-h-[44px] py-3 px-4 text-sm"
              rows={1}
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading || isListening}
              className="p-3 bg-[var(--primary)] text-white rounded-full ml-2 disabled:opacity-50 transition-colors"
            >
              <Send size={18} />
            </button>
          </div>

          <button
            onClick={toggleListening}
            className={`p-4 rounded-full flex-shrink-0 shadow-lg transition-all transform hover:scale-105 active:scale-95 ${isListening
                ? 'bg-blue-500 text-white'
                : isSpeaking
                  ? 'bg-green-500 text-white'
                  : 'bg-[var(--card)] border border-[var(--border)] text-[var(--foreground)]'
              }`}
          >
            {isListening ? (
              <div className="relative">
                <Square size={24} className="fill-current" />
                <div className="absolute -inset-4 rounded-full border-2 border-blue-500 animate-ping"></div>
              </div>
            ) : isSpeaking ? (
              <Volume2 size={24} className="animate-pulse" />
            ) : (
              <Mic size={24} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatScreen;
