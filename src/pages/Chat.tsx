import React, { useState, useEffect, useRef } from 'react';
import { collection, query, where, orderBy, getDocs, addDoc, serverTimestamp, setDoc, doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { useAuth } from '@/context/AuthContext';
import { Loader } from '@/components/ui/Loader';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Send, User as UserIcon } from 'lucide-react';
import { ChatMessage, Chat as ChatType } from '@/types';

// For demo purposes, we do client-side join on users. In production, consider duplicate fields or Cloud Functions.
const Chat: React.FC = () => {
  const { user } = useAuth();
  const [chats, setChats] = useState<(ChatType & { otherUserName?: string })[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 1. Fetch Chat List
  useEffect(() => {
    if (!user) return;
    
    // Subscribe to chats where user is a participant
    const q = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', user.uid),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const chatsData = [];
      for (const docSnap of snapshot.docs) {
        const chat = { id: docSnap.id, ...docSnap.data() } as ChatType;
        
        // Find other participant ID
        const otherUserId = chat.participants.find(id => id !== user.uid);
        
        // Fetch other user's name (Normally cached or denormalized)
        let otherUserName = 'Unknown User';
        if (otherUserId) {
           try {
              const uDoc = await getDocs(query(collection(db, 'users'), where('uid', '==', otherUserId)));
              if (!uDoc.empty) otherUserName = uDoc.docs[0].data().name;
           } catch(e) {}
        }

        chatsData.push({ ...chat, otherUserName });
      }
      setChats(chatsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // 2. Fetch Messages for Active Chat
  useEffect(() => {
    if (!activeChatId) return;

    const q = query(
      collection(db, `chats/${activeChatId}/messages`),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatMessage));
      setMessages(msgsData);
      
      // Auto-scroll to bottom
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    });

    return () => unsubscribe();
  }, [activeChatId]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user || !activeChatId) return;

    try {
      const msgText = newMessage.trim();
      setNewMessage(''); // optimistic clear
      
      // 1. Add message to subcollection
      await addDoc(collection(db, `chats/${activeChatId}/messages`), {
        senderId: user.uid,
        text: msgText,
        createdAt: serverTimestamp()
      });

      // 2. Update parent chat lastMessage & updatedAt
      await setDoc(doc(db, 'chats', activeChatId), {
        lastMessage: msgText,
        updatedAt: serverTimestamp()
      }, { merge: true });

    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  if (loading) {
    return <div className="flex justify-center py-32"><Loader size="lg" /></div>;
  }

  return (
    <div className="container mx-auto py-6 px-4 h-[calc(100vh-80px)]">
      <div className="glass-card flex h-full rounded-3xl overflow-hidden shadow-xl border border-white/20">
        
        {/* Left Sidebar - Chat List */}
        <div className={`w-full md:w-1/3 border-r border-border bg-background/40 backdrop-blur-md flex flex-col ${activeChatId ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-4 border-b border-border">
            <h2 className="text-xl font-bold">Messages</h2>
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
            {chats.length > 0 ? (
              chats.map(chat => (
                <div 
                  key={chat.id}
                  onClick={() => setActiveChatId(chat.id)}
                  className={`p-4 rounded-2xl cursor-pointer transition-colors mb-2 flex items-center gap-3 ${
                    activeChatId === chat.id 
                      ? 'bg-primary/10 border border-primary/20' 
                      : 'hover:bg-background/80 border border-transparent'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center text-muted-foreground shrink-0">
                    <UserIcon className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold truncate">{chat.otherUserName}</h4>
                    <p className="text-sm text-muted-foreground truncate">{chat.lastMessage}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center p-8 text-muted-foreground">
                <p>No conversations yet.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Area - Chat Window */}
        <div className={`w-full md:w-2/3 flex flex-col bg-background/20 backdrop-blur-sm ${!activeChatId ? 'hidden md:flex' : 'flex'}`}>
          {activeChatId ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-border flex items-center gap-3 bg-background/40 backdrop-blur-md sticky top-0 z-10">
                <button 
                  className="md:hidden p-2 -ml-2 text-muted-foreground"
                  onClick={() => setActiveChatId(null)}
                >
                  ←
                </button>
                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-muted-foreground">
                  <UserIcon className="w-5 h-5" />
                </div>
                <h3 className="font-bold">{chats.find(c => c.id === activeChatId)?.otherUserName}</h3>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                {messages.map((msg, idx) => {
                  const isMe = msg.senderId === user?.uid;
                  return (
                    <div key={msg.id || idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[70%] rounded-2xl p-3 ${
                        isMe 
                          ? 'bg-primary text-primary-foreground rounded-tr-sm shadow-md' 
                          : 'bg-secondary text-secondary-foreground rounded-tl-sm shadow-sm'
                      }`}>
                        <p>{msg.text}</p>
                        <p className={`text-[10px] mt-1 text-right ${isMe ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                          {msg.createdAt?.toDate ? msg.createdAt.toDate().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'Sending...'}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-4 border-t border-border bg-background/40 backdrop-blur-md">
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <Input 
                    value={newMessage}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="rounded-full bg-background/60 h-12"
                  />
                  <Button type="submit" size="sm" className="rounded-full shrink-0 h-12 w-12" disabled={!newMessage.trim()}>
                    <Send className="w-5 h-5 ml-1" />
                  </Button>
                </form>
              </div>
            </>
          ) : (
             <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-8 text-center">
               <div className="w-20 h-20 rounded-full bg-secondary/50 flex items-center justify-center mb-4">
                 <Send className="w-10 h-10 -ml-1 mt-1 opacity-50" />
               </div>
               <h3 className="text-xl font-bold mb-2 text-foreground">Your Messages</h3>
               <p>Select a conversation from the sidebar to chat or start a new inquiry from a hostel page.</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Chat;
