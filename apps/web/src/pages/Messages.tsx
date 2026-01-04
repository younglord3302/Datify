import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import io, { Socket } from "socket.io-client";
import GlassCard from "../components/GlassCard";
import { Send, User as UserIcon, MoreVertical, Phone, Video, ArrowLeft, MapPin, ChevronRight, Search, Heart, Shield } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

interface Message {
  id: string;
  content: string; // Changed from text to match backend
  senderId: string; // Changed from sender to match backend
  timestamp: Date;
}

interface User {
  id: string;
  name: string;
  avatar: string; // URL or placeholder color
  isOnline: boolean;
}

// Mock of current user (replace with actual auth context later)
const CURRENT_USER_ID = "1"; 

const Messages: React.FC = () => {
  const { userId } = useParams<{ userId: string }>(); // The ID of the person we are chatting with
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [matchId, setMatchId] = useState<string | null>(null);

  // Mock matches list (Sidebar data)
  const matches: User[] = [
    { id: "2", name: "Alice", avatar: "bg-pink-500", isOnline: true },
    { id: "3", name: "Jessica", avatar: "bg-purple-500", isOnline: false },
    { id: "4", name: "Emily", avatar: "bg-indigo-500", isOnline: true },
  ];

  const activeUser = matches.find(m => m.id === userId);

  useEffect(() => {
    // 1. Initialize Socket
    const token = localStorage.getItem("token") || "DEV_TOKEN_USER_1"; 
    
    // Use env variable for production deployment
    const URL = (import.meta as any).env.VITE_API_URL || 'http://localhost:3004';
    
    socketRef.current = io(URL, {
      auth: { token }
    });

    const socket = socketRef.current;

    socket.on("connect", () => {
      console.log("Connected to chat server");
    });

    socket.on("connect_error", (err) => {
      console.error("Connection error:", err);
    });

    socket.on("receiveMessage", (message: any) => {
      console.log("Received:", message);
      const formattedMsg: Message = {
        id: message.id?.toString() || Date.now().toString(),
        content: message.content,
        senderId: message.senderId?.toString(),
        timestamp: new Date(message.timestamp || Date.now()),
      };
      setMessages((prev) => [...prev, formattedMsg]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (userId) {
      // Map userId to matchId (Mock logic matching backend seed)
      // Alice (2) -> Match 1
      // Jessica (3) -> Match 2
      let mId = "0";
      if (userId === "2") mId = "1";
      if (userId === "3") mId = "2";
      
      if (mId !== "0") {
        setMatchId(mId);

        if (socketRef.current) {
             console.log(`Joining match ${mId} for user ${userId}`);
             socketRef.current.emit("joinMatch", mId);
        }

        // Fetch history
        const token = localStorage.getItem("token") || 'DEV_TOKEN_USER_1';
        const URL = (import.meta as any).env.VITE_API_URL || 'http://localhost:3004';
        fetch(`${URL}/messages/${mId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        })
        .then(res => res.json())
        .then(data => {
            if (Array.isArray(data)) {
                setMessages(data.map((m: any) => ({
                    id: m.id.toString(),
                    content: m.content,
                    senderId: m.senderId.toString(),
                    timestamp: new Date(m.timestamp)
                })));
            }
        })
        .catch(err => console.error("Failed to fetch messages", err));
      }
    }
  }, [userId]);

  const sendMessage = () => {
    if (newMessage.trim() && socketRef.current && matchId) {
      const content = newMessage;
      
      // Optimistic UI update
      const tempMsg: Message = {
        id: Date.now().toString(), // temporary ID
        content: content,
        senderId: CURRENT_USER_ID,
        timestamp: new Date(),
      };
      // We don't add optimistically if we trust the loopback speed, 
      // but to be safe and avoid duplicates if the backend echoes back:
      // The backend DOES echo back to the room. 
      // If we add it here, we might get double.
      // However, usually we filter out our own echo or just replace pending.
      // For simplicity in this demo, I will NOT add optimistically and wait for the echo 
      // OR I will add it and rely on React key deduping (unreliable).
      // Let's rely on the echo for now to ensure we know it went through.
      // setMessages((prev) => [...prev, tempMsg]); 
      
      setNewMessage("");

      // Emit to backend
      socketRef.current.emit("sendMessage", {
        matchId: matchId,
        content: content,
      });
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  return (
    <div className="flex h-[calc(100vh-5rem)] md:h-full overflow-hidden text-white font-sans relative">
      {/* Sidebar - Matches */}
      <div className={`w-full md:w-80 border-r border-white/10 flex-col glass ${userId ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-6 border-b border-white/10">
          <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-violet-500">
            Matches
          </h2>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {matches.map((user) => (
            <div 
              key={user.id} 
              className={`p-3 rounded-xl flex items-center gap-3 cursor-pointer transition-all hover:bg-white/10 ${userId === user.id ? 'bg-white/10 border border-white/5' : ''}`}
              onClick={() => window.location.href = `/messages/${user.id}`} 
            >
              <div className={`w-12 h-12 rounded-full ${user.avatar} relative flex items-center justify-center text-lg font-bold`}>
                {user.name[0]}
                {user.isOnline && <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-[#0f0518] rounded-full"></span>}
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-gray-100">{user.name}</h3>
                <p className="text-xs text-gray-400">Tap to chat</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className={`flex-1 flex-col relative ${userId ? 'flex' : 'hidden md:flex'}`}>
        {userId ? (
          <>
            {/* Chat Header */}
            <div className="h-20 glass-strong border-b border-white/10 flex items-center justify-between px-4 md:px-6 z-10">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => window.location.href = '/messages'} 
                  className="md:hidden p-2 -ml-2 text-gray-400 hover:text-white"
                >
                  <ArrowLeft size={24} />
                </button>
                <div className={`w-10 h-10 rounded-full ${activeUser?.avatar || 'bg-gray-500'} flex items-center justify-center`}>
                  {activeUser?.name[0] || 'U'}
                </div>
                <div>
                  <h3 className="font-bold text-lg">{activeUser?.name || 'Unknown User'}</h3>
                  <span className="text-xs text-green-400 flex items-center gap-1">
                    {activeUser?.isOnline ? 'Online now' : 'Offline'}
                  </span>
                </div>
              </div>
              <div className="flex gap-2 md:gap-4 text-gray-400">
                <button className="p-2 hover:bg-white/10 rounded-full transition"><Phone size={20} /></button>
                <button className="p-2 hover:bg-white/10 rounded-full transition"><Video size={20} /></button>
                <button className="p-2 hover:bg-white/10 rounded-full transition"><MoreVertical size={20} /></button>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
              {messages.length === 0 && (
                 <div className="h-full flex flex-col items-center justify-center text-gray-500 opacity-60">
                    <UserIcon size={48} className="mb-2"/>
                    <p>Start the conversation with {activeUser?.name}</p>
                 </div>
              )}
              
              {messages.map((message) => {
                const isMe = message.senderId === CURRENT_USER_ID;
                return (
                  <div key={message.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div 
                      className={`max-w-[75%] p-3 md:p-4 rounded-2xl ${
                        isMe 
                          ? 'bg-gradient-to-br from-violet-600 to-indigo-600 text-white rounded-tr-none shadow-lg shadow-indigo-500/20' 
                          : 'glass text-gray-100 rounded-tl-none'
                      }`}
                    >
                      <p className="text-sm leading-relaxed">{message.content}</p>
                      <span className="text-[10px] opacity-60 mt-2 block text-right">
                        {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-3 md:p-4 glass border-t border-white/10 mb-16 md:mb-0">
              <div className="flex items-center gap-2 md:gap-3 bg-black/20 rounded-full p-2 border border-white/5">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                  className="flex-1 bg-transparent px-4 py-2 text-sm focus:outline-none placeholder-gray-500 text-white"
                  placeholder="Type a message..."
                />
                <button
                  onClick={sendMessage}
                  className="p-3 bg-indigo-600 rounded-full hover:bg-indigo-500 transition shadow-lg shadow-indigo-500/30 group"
                >
                  <Send size={18} className="group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 hidden md:flex flex-col items-center justify-center glass">
            <div className="bg-gradient-to-br from-pink-500 to-violet-600 w-20 h-20 rounded-3xl rotate-12 flex items-center justify-center shadow-2xl shadow-violet-500/30 mb-6">
              <UserIcon size={40} className="text-white -rotate-12"/>
            </div>
            <h2 className="text-3xl font-bold mb-2">Select a Match</h2>
            <p className="text-gray-400">Choose someone from the sidebar to start chatting.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Messages;
