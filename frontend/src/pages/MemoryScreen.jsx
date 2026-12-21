import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, MessageSquare } from 'lucide-react';
import { getMemories, deleteMemory } from '../services/assistant.service';
import { useAppContext } from '../context/AppContext';

const MemoryScreen = () => {
  const navigate = useNavigate();
  const { setActiveConversationId } = useAppContext();
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMemories = async () => {
      try {
        const data = await getMemories();
        if (data.success) {
          setMemories(data.data);
        }
      } catch (error) {
        console.error("Failed to fetch memories", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMemories();
  }, []);

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this memory?')) {
      try {
        await deleteMemory(id);
        setMemories(memories.filter(m => m.id !== id));
      } catch (error) {
        console.error("Failed to delete memory", error);
      }
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto h-full overflow-y-auto">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <span className="text-3xl">🧠</span> My Memory
      </h2>

      {loading ? (
        <div className="flex justify-center p-10"><span className="animate-pulse">Loading memories...</span></div>
      ) : memories.length === 0 ? (
        <div className="text-center text-gray-500 mt-10 p-10 bg-[var(--card)] rounded-xl border border-[var(--border)]">
          No memories yet. Talk to Baap AI and share some details!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {memories.map(memory => (
            <div 
              key={memory.id} 
              onClick={() => {
                if (memory.conversation_id) {
                  setActiveConversationId(memory.conversation_id);
                  navigate('/');
                } else {
                  // Fallback for older memories without a linked conversation
                  navigate('/');
                }
              }}
              className="bg-[var(--card)] p-4 rounded-xl border border-[var(--border)] shadow-sm relative group cursor-pointer hover:border-[var(--primary)] transition-all"
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(memory.id);
                }}
                className="absolute top-2 right-2 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
              >
                <Trash2 size={18} />
              </button>
              <div className="text-xs font-semibold text-[var(--primary)] uppercase tracking-wider mb-1">
                {memory.memory_key.replace(/_/g, ' ')}
              </div>
              <div className="text-lg text-[var(--foreground)]">
                {memory.memory_value}
              </div>
              <div className="text-xs text-gray-400 mt-2">
                Type: {memory.memory_type}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MemoryScreen;
