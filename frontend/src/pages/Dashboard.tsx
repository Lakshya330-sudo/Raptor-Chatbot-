import axios from "axios";
import { createClient } from "@/lib/client";
import { BACKEND_URL } from "@/lib/config";
import type { User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import Sidebar from "@/components/Sidebar";
import ChatArea from "@/components/ChatArea";

const supabase = createClient();

interface Conversation {
  id: string;
  title: string;
  slug: string;
}

interface Message {
  role: "USER" | "ASSISTANT";
  content: string;
}

export default function Dashboard() {
    const [user, setUser] = useState<User | null>(null);
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [currentChatId, setCurrentChatId] = useState<string | undefined>();
    const [messages, setMessages] = useState<Message[]>([]);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        async function getInfo() {
            const { data, error } = await supabase.auth.getUser();
            if (data.user) {
                setUser(data.user);
            } else {
                navigate("/auth");
            }
        }
        getInfo();
    }, [navigate]);

    const fetchConversations = async () => {
        if (!user) return;
        const { data: { session } } = await supabase.auth.getSession();
        try {
            const res = await axios.get(`${BACKEND_URL}/Conversations`, {
                headers: { Authorization: session?.access_token }
            });
            setConversations(res.data.conversations || []);
        } catch (e) {
            console.error("Failed to load conversations", e);
        }
    };

    useEffect(() => {
        fetchConversations();
    }, [user]);

    const handleSelectConversation = async (id: string) => {
        setCurrentChatId(id);
        setIsSidebarOpen(false);
        const { data: { session } } = await supabase.auth.getSession();
        try {
            const res = await axios.get(`${BACKEND_URL}/Conversations/${id}`, {
                headers: { Authorization: session?.access_token }
            });
            if (res.data.conversation?.messages) {
                setMessages(res.data.conversation.messages);
            }
        } catch (e) {
            console.error("Failed to load messages", e);
        }
    };

    const handleNewChat = () => {
        setCurrentChatId(undefined);
        setMessages([]);
        setIsSidebarOpen(false);
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        setUser(null);
        navigate("/auth");
    };

    const handleSendMessage = async (query: string) => {
        const { data: { session } } = await supabase.auth.getSession();
        const token = session?.access_token;
        if (!token) return;

        // Optimistically add user message
        setMessages(prev => [...prev, { role: "USER", content: query }]);
        setIsLoading(true);

        try {
            const endpoint = currentChatId ? "/Raptor_ask/Follow_Up" : "/Raptor_ask";
            const body = currentChatId ? { conversationId: currentChatId, query } : { query };

            const response = await fetch(`${BACKEND_URL}${endpoint}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": token
                },
                body: JSON.stringify(body)
            });

            if (!response.body) throw new Error("No response body");
            
            // Setup an empty assistant message we'll append to
            setMessages(prev => [...prev, { role: "ASSISTANT", content: "" }]);

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let done = false;
            let fullText = "";

            while (!done) {
                const { value, done: doneReading } = await reader.read();
                done = doneReading;
                if (value) {
                    const chunk = decoder.decode(value, { stream: true });
                    // Hacky parsing to strip out the <SOURCES> block for now
                    if (chunk.includes("<SOURCES>")) {
                        const parts = chunk.split("<SOURCES>");
                        fullText += parts[0];
                        // we ignore the sources JSON for the basic UI
                    } else if (!fullText.includes("<SOURCES>")) {
                        fullText += chunk;
                    }
                    
                    setMessages(prev => {
                        const newMessages = [...prev];
                        const lastMessage = newMessages[newMessages.length - 1];
                        if (lastMessage) {
                            newMessages[newMessages.length - 1] = {
                                role: lastMessage.role,
                                content: fullText.replace(/<SOURCES>[\s\S]*/, '')
                            };
                        }
                        return newMessages;
                    });
                }
            }

            // Refresh conversations list if this was a new chat
            if (!currentChatId) {
                fetchConversations();
            }

        } catch (e) {
            console.error("Failed to send message", e);
        } finally {
            setIsLoading(false);
        }
    };

    if (!user) return <div className="h-screen w-screen bg-[#212121]" />; // simple loading state

    return (
        <div className="flex h-screen w-screen bg-[#212121] overflow-hidden">
            <Sidebar 
                user={user}
                conversations={conversations}
                onNewChat={handleNewChat}
                onSelectConversation={handleSelectConversation}
                onLogout={handleLogout}
                isOpen={isSidebarOpen}
                setIsOpen={setIsSidebarOpen}
                currentChatId={currentChatId}
            />
            <ChatArea 
                messages={messages}
                onSendMessage={handleSendMessage}
                isLoading={isLoading}
                onToggleSidebar={() => setIsSidebarOpen(true)}
            />
        </div>
    );
} 