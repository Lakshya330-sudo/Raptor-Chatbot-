import { Plus, MessageSquare, LogOut, PanelLeftClose, Menu } from "lucide-react";
import type { User } from "@supabase/supabase-js";

interface Conversation {
  id: string;
  title: string;
  slug: string;
}

interface SidebarProps {
  user: User | null;
  conversations: Conversation[];
  onNewChat: () => void;
  onSelectConversation: (id: string) => void;
  onLogout: () => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  currentChatId?: string;
}

export default function Sidebar({ user, conversations, onNewChat, onSelectConversation, onLogout, isOpen, setIsOpen, currentChatId }: SidebarProps) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden" 
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar container */}
      <div className={`fixed inset-y-0 left-0 z-50 w-[260px] bg-[#171717] text-[#ececec] transform transition-transform duration-200 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0`}>
        
        {/* Top actions */}
        <div className="p-3 flex gap-2">
          <button 
             className="md:hidden p-2 hover:bg-[#2f2f2f] rounded-md transition-colors text-[#b4b4b4] hover:text-white"
             onClick={() => setIsOpen(false)}
             aria-label="Close sidebar"
             title="Close sidebar"
          >
            <PanelLeftClose size={20} />
          </button>
          <button 
            onClick={onNewChat}
            className="flex-1 flex items-center gap-2 p-2 rounded-md hover:bg-[#2f2f2f] transition-colors"
          >
            <Plus size={16} />
            <span className="text-sm font-medium">New chat</span>
          </button>
        </div>

        {/* Conversation list */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          <div className="text-xs font-semibold text-[#878787] px-2 py-2">Today</div>
          {conversations.map((conv) => (
            <button
              key={conv.id}
              onClick={() => onSelectConversation(conv.id)}
              className={`w-full flex items-center gap-2 p-2 rounded-md transition-colors text-left ${currentChatId === conv.id ? 'bg-[#2f2f2f] text-white' : 'hover:bg-[#2f2f2f] text-[#ececec]'}`}
            >
              <MessageSquare size={16} className="shrink-0" />
              <span className="text-sm truncate">{conv.title || "New Chat"}</span>
            </button>
          ))}
          {conversations.length === 0 && (
            <div className="text-sm text-[#878787] px-2 italic">No conversations yet</div>
          )}
        </div>

        {/* Bottom profile area */}
        <div className="p-3 border-t border-white/10">
          {user && (
            <div className="flex items-center gap-2 p-2 rounded-md hover:bg-[#2f2f2f] transition-colors group cursor-pointer" onClick={onLogout}>
              <div className="w-8 h-8 rounded-sm bg-gradient-to-br from-green-400 to-blue-500 shrink-0 flex items-center justify-center text-white font-bold">
                {user.email?.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 truncate text-sm font-medium">
                {user.email}
              </div>
              <LogOut size={16} className="text-[#878787] opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
