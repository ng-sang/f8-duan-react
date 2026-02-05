import React, { useEffect, useState, useRef } from 'react';
// Import Socket.IO
import { io, Socket } from 'socket.io-client';

// Import APIs
import { 
  getConversationsApi, 
  getMessagesApi, 
  sendTextMessageApi,
  createConversationApi,
  sendImageMessageApi,
  markMessageAsReadApi 
} from '../../apis/message';
import { searchUsersApi, getSearchHistoryApi } from '../../apis/user'; 

// Import Icons
import { SquarePen, Image as ImageIcon, X, ArrowLeft } from 'lucide-react';

// CẤU HÌNH SOCKET URL
const SOCKET_URL = "https://instagram.f8team.dev"; 

// --- HELPER FUNCTIONS ---
const getAvatarUrl = (path: string | null | undefined) => {
    if (!path) return "https://i.pinimg.com/736x/c6/e5/65/c6e56503cfdd87da299f72dc416023d4.jpg"; 
    if (path.startsWith('http') || path.startsWith('blob:') || path.startsWith('data:')) {
        return path;
    }
    return `https://instagram.f8team.dev${path}`;
};

const getSenderId = (msg: any) => {
    if (!msg) return null;
    if (msg.senderId) return (typeof msg.senderId === 'object' && msg.senderId._id) ? msg.senderId._id : msg.senderId;
    if (msg.sender) return (typeof msg.sender === 'object' && msg.sender._id) ? msg.sender._id : msg.sender;
    return null;
};

const formatTimeMessage = (isoString: string) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return isNaN(date.getTime()) ? '' : date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
};

const formatDateHeader = (isoString: string) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return isNaN(date.getTime()) ? '' : date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

const formatTimeAgo = (isoString: string) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMinutes = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);
    if (diffMinutes < 60) return 'vừa xong';
    if (diffHours < 24) return `${diffHours} giờ`;
    if (diffDays < 7) return `${diffDays} ngày`;
    return `${date.getDate()} thg ${date.getMonth() + 1}`;
};

interface Props {
    onNavigate?: (page: string) => void;
}

export default function MessagesPage({ onNavigate }: Props) {
  // --- STATE ---
  const [conversations, setConversations] = useState<any[]>([]);
  
  // [SỬA] Khởi tạo activeConvId từ localStorage ngay lập tức
  const [activeConvId, setActiveConvId] = useState<string | null>(() => localStorage.getItem('activeConvId'));
  
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  
  const [currentUser, setCurrentUser] = useState<any>(() => {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
  });

  const [recipient, setRecipient] = useState<any>(null);
  
  const [showNewMessageModal, setShowNewMessageModal] = useState(false);
  const [followingList, setFollowingList] = useState<any[]>([]); 
  
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [socket, setSocket] = useState<Socket | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef<any>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- 1. INIT & SOCKET CONNECTION ---
  useEffect(() => {
    if (currentUser) {
        fetchConversations(currentUser);
    }

    const accessToken = localStorage.getItem('accessToken');
    if (accessToken) {
        const newSocket = io(SOCKET_URL, {
            auth: { token: accessToken },
            transports: ['websocket', 'polling']
        });
        setSocket(newSocket);
        return () => { newSocket.disconnect(); };
    }
  }, []);

  // --- [MỚI] TỰ ĐỘNG CHỌN CHAT KHI LOAD TRANG ---
  useEffect(() => {
      if (conversations.length > 0 && activeConvId && !recipient) {
          const targetConv = conversations.find(c => c._id === activeConvId);
          if (targetConv) {
              handleSelectConversation(targetConv);
          }
      }
  }, [conversations, activeConvId]);

  // --- 2. SOCKET EVENTS LISTENER ---
  useEffect(() => {
      if (!socket) return;

      socket.on("new_message", (message: any) => {
          if (activeConvId && String(message.conversationId) === String(activeConvId)) {
              setMessages((prev) => {
                  if (prev.some(m => m._id === message._id)) return prev;
                  return [...prev, message];
              });
              if (message.senderId !== currentUser?._id) markMessageAsReadApi(message._id);
              setIsTyping(false);
          }

          setConversations((prev) => {
              const updated = prev.map(conv => {
                  if (String(conv._id) === String(message.conversationId)) {
                      return { ...conv, lastMessage: message, updatedAt: new Date().toISOString() };
                  }
                  return conv;
              });
              return updated.sort((a, b) => 
                  new Date(b.updatedAt || b.lastMessage?.createdAt).getTime() - 
                  new Date(a.updatedAt || a.lastMessage?.createdAt).getTime()
              );
          });
      });

      socket.on("typing", ({ conversationId, userId }) => {
          if (activeConvId === conversationId && userId !== currentUser?._id) setIsTyping(true);
      });

      socket.on("stop_typing", ({ conversationId, userId }) => {
          if (activeConvId === conversationId && userId !== currentUser?._id) setIsTyping(false);
      });

      return () => {
          socket.off("new_message"); socket.off("typing"); socket.off("stop_typing");
      };
  }, [socket, activeConvId, currentUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, previewUrl, isTyping]);

  // --- HANDLERS ---
  const handleImageClick = () => fileInputRef.current?.click();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      e.target.value = '';
  };

  const clearSelectedFile = () => { setSelectedFile(null); setPreviewUrl(null); };

  const fetchConversations = async (userContext?: any) => {
      const userToCheck = userContext || currentUser;
      if (!userToCheck) return;
      try {
        const res = await getConversationsApi(); 
        const innerData = res.data.data || res.data; 
        const list = (innerData && Array.isArray(innerData.conversations)) ? innerData.conversations : (Array.isArray(innerData) ? innerData : []);
        const filteredList = list.filter((conv: any) => conv.participants?.some((p: any) => p._id !== userToCheck._id));
        setConversations(filteredList);
      } catch (error) { console.error("Lỗi fetch conversations:", error); }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setNewMessage(e.target.value);
      if (!socket || !activeConvId) return;
      socket.emit("typing", { conversationId: activeConvId });
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => socket.emit("stop_typing", { conversationId: activeConvId }), 2000);
  };

  const handleSelectConversation = async (conv: any) => {
    try {
      localStorage.setItem('activeConvId', conv._id); 
      setActiveConvId(conv._id);
      setIsTyping(false);

      const myId = currentUser?._id || JSON.parse(localStorage.getItem('user') || '{}')._id;
      const partner = conv.participants?.find((p: any) => p._id !== myId) || conv.participants?.[0] || {};
      setRecipient(partner);

      const lastMsg = conv.lastMessage;
      if (lastMsg && getSenderId(lastMsg) !== myId && !lastMsg.isRead) {
          try {
              await markMessageAsReadApi(lastMsg._id);
              setConversations(prev => prev.map(c => c._id === conv._id ? { ...c, lastMessage: { ...c.lastMessage, isRead: true } } : c));
          } catch (err) {}
      }
      
      const res = await getMessagesApi(conv._id); 
      const msgData = res.data.data || res.data;
      const msgList = Array.isArray(msgData) ? msgData : (msgData.messages || []);
      setMessages([...msgList].sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())); 
    } catch (error) { console.error("Lỗi fetch messages:", error); }
  };

  const handleCreateConversation = async (targetUser: any) => {
      try {
          const res = await createConversationApi(targetUser._id);
          const newConv = res.data.data || res.data;
          if (!conversations.find(c => c._id === newConv._id)) setConversations(prev => [newConv, ...prev]);
          setShowNewMessageModal(false); setSearchTerm('');
          handleSelectConversation(newConv);
      } catch (error) { console.error("Lỗi tạo chat:", error); }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!newMessage.trim() && !selectedFile) || !activeConvId || !recipient) return;
    if (socket) socket.emit("stop_typing", { conversationId: activeConvId });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    const tempId = Date.now().toString();
    const fileToSend = selectedFile;
    const textToSend = newMessage;
    const previewToSend = previewUrl; 

    setNewMessage(''); clearSelectedFile();

    try {
      if (fileToSend) {
          const optimisticImgMsg = { _id: tempId, imageUrl: previewToSend, senderId: currentUser._id, messageType: 'image', createdAt: new Date().toISOString() };
          setMessages(prev => [...prev, optimisticImgMsg]);
          const res = await sendImageMessageApi(activeConvId, recipient._id, fileToSend);
          const realMsg = res.data.data || res.data; 
          if (realMsg) setMessages(prev => prev.map(msg => msg._id === tempId ? { ...realMsg, imageUrl: previewToSend } : msg));
      } 
      if (textToSend.trim()) {
          const optimisticTextMsg = { _id: tempId + 'txt', content: textToSend, senderId: currentUser._id, messageType: 'text', createdAt: new Date().toISOString() };
          if (!fileToSend) setMessages(prev => [...prev, optimisticTextMsg]);
          const res = await sendTextMessageApi(activeConvId, recipient._id, textToSend);
          const realMsg = res.data.data || res.data;
          if(realMsg && !fileToSend) setMessages(prev => prev.map(msg => msg._id === tempId + 'txt' ? realMsg : msg));
      }
    } catch (error) { 
        console.error("Lỗi gửi tin:", error); 
        setMessages(prev => prev.filter(msg => msg._id !== tempId && msg._id !== tempId + 'txt'));
    }
  };

  const handleOpenModal = async () => {
      setShowNewMessageModal(true); setSearchTerm(''); 
      try {
          const accessToken = localStorage.getItem('accessToken') || '';
          const res = await getSearchHistoryApi(accessToken); 
          const data = res.data.data || res.data || [];
          setFollowingList(Array.isArray(data) ? data : []);
      } catch (e) { setFollowingList([]); }
  };

  const handleCloseChat = () => { 
      localStorage.removeItem('activeConvId');
      setActiveConvId(null); setRecipient(null); setIsTyping(false);
  };

  const handleViewProfile = () => {
      if (recipient && recipient._id && onNavigate) {
          localStorage.setItem('currentProfileId', recipient._id);
          onNavigate('profile');
      }
  };

  const userListToDisplay = searchTerm ? searchResults : followingList;

  return (
    <div className="flex h-full w-full bg-black text-white font-sans">
      <div className={`flex-col flex-shrink-0 h-full border-r border-[#262626] w-full md:w-[398px] ${activeConvId ? 'hidden md:flex' : 'flex'}`}>
          <div className="h-[75px] px-6 flex items-center justify-between pt-4">
              <div className="font-bold text-xl flex items-center gap-1 cursor-pointer">
                  {currentUser?.username} <span className="text-xs rotate-180">^</span>
              </div>
              <SquarePen size={24} className="cursor-pointer hover:text-gray-300" onClick={handleOpenModal} />
          </div>
          <div className="px-6 flex items-center justify-between mb-4 mt-2">
              <div className="font-bold text-base">Tin nhắn</div>
              <div className="text-gray-400 font-semibold text-sm cursor-pointer">Tin nhắn đang chờ</div>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar">
              {conversations.length > 0 ? (
                  conversations.map((conv: any) => {
                      const partner = conv.participants?.find((p: any) => p._id !== currentUser?._id) || {};
                      const isSelected = activeConvId === conv._id;
                      const lastMsg = conv.lastMessage;
                      const isLastMsgMine = String(getSenderId(lastMsg)) === String(currentUser?._id);
                      let previewText = lastMsg ? (lastMsg.messageType === 'image' ? 'Đã gửi 1 ảnh' : lastMsg.content) : 'Bắt đầu cuộc trò chuyện';
                      const isUnread = !lastMsg?.isRead && !isLastMsgMine;

                      return (
                          <div key={conv._id} onClick={() => handleSelectConversation(conv)} className={`px-6 py-3 flex items-center gap-3 cursor-pointer hover:bg-[#121212] transition-colors ${isSelected ? 'bg-[#262626]' : ''}`}>
                              <div className="w-14 h-14 rounded-full overflow-hidden flex-shrink-0 border border-[#262626]">
                                  <img src={getAvatarUrl(partner.profilePicture)} className="w-full h-full object-cover" onError={(e) => { e.currentTarget.src = getAvatarUrl(null); }}/> 
                              </div>
                              <div className="flex-1 min-w-0 flex flex-col justify-center gap-0.5">
                                  <div className={`text-[14px] font-normal truncate ${isUnread ? "text-white font-bold" : "text-white"}`}>{partner.fullName || partner.username}</div>
                                  <div className={`text-[13px] truncate flex gap-1 ${isUnread ? "text-white font-bold" : "text-gray-400"}`}>
                                      <span>{isLastMsgMine && "Bạn: "}{previewText}</span>
                                      {lastMsg?.createdAt && <span>· {formatTimeAgo(lastMsg.createdAt)}</span>}
                                  </div>
                              </div>
                              {isUnread && <div className="w-2.5 h-2.5 bg-[#0095F6] rounded-full"></div>}
                          </div>
                      );
                  })
              ) : (
                  <div className="p-5 text-gray-500 text-center text-sm">Chưa có tin nhắn nào.</div>
              )}
          </div>
      </div>

      <div className={`flex-1 flex-col min-w-0 bg-black h-full ${activeConvId ? 'flex' : 'hidden md:flex'}`}>
          {activeConvId && recipient ? (
              <>
                  <div className="h-[75px] border-b border-[#262626] flex items-center justify-between px-4 bg-black">
                      <div className="flex items-center gap-3">
                          <div className="md:hidden cursor-pointer p-1" onClick={handleCloseChat}><ArrowLeft size={24} /></div>
                          <div className="flex items-center gap-3 cursor-pointer" onClick={handleViewProfile}>
                              <div className="w-10 h-10 rounded-full overflow-hidden border border-[#262626] flex-shrink-0">
                                   <img src={getAvatarUrl(recipient.profilePicture)} className="w-full h-full object-cover" onError={(e) => { e.currentTarget.src = getAvatarUrl(null); }}/>
                              </div>
                              <div className="font-semibold text-base">{recipient.fullName || recipient.username}</div>
                          </div>
                      </div>
                      <div className="flex gap-4 pr-2 items-center">
                          <X size={30} className="cursor-pointer hover:text-gray-400 ml-2" onClick={handleCloseChat} title="Đóng đoạn chat"/>
                      </div>
                  </div>

                  <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1 custom-scrollbar">
                      <div className="flex flex-col items-center justify-center pt-10 pb-14">
                           <div className="w-24 h-24 rounded-full overflow-hidden mb-3 border border-[#262626] flex-shrink-0">
                                <img src={getAvatarUrl(recipient.profilePicture)} className="w-full h-full object-cover" />
                           </div>
                           <div className="text-xl font-semibold mb-1">{recipient.fullName || recipient.username}</div>
                           <div className="text-sm text-gray-400 mb-4">{recipient.username} · Instagram</div>
                           <button onClick={handleViewProfile} className="px-4 py-1.5 rounded-lg bg-[#262626] text-sm font-semibold hover:bg-[#363636]">Xem trang cá nhân</button>
                      </div>

                      {messages.map((msg: any, index: number) => {
                          const isMe = String(getSenderId(msg)) === String(currentUser?._id);
                          const currentDate = formatDateHeader(msg.createdAt);
                          const showDateHeader = currentDate !== (index > 0 ? formatDateHeader(messages[index - 1].createdAt) : null);
                          const imageSrc = msg.messageType === 'image' ? getAvatarUrl(msg.imageUrl || msg.content) : null;

                          return (
                              <React.Fragment key={msg._id || index}>
                                  {showDateHeader && <div className="flex justify-center my-6"><span className="text-xs text-[#a8a8a8] font-medium">{currentDate}</span></div>}
                                  <div className={`flex w-full group ${isMe ? 'justify-end' : 'justify-start items-end gap-2'} mb-1 relative`}>
                                      {!isMe && <div className="w-7 h-7 flex-shrink-0 mb-1"><img src={getAvatarUrl(recipient.profilePicture)} className="w-full h-full rounded-full object-cover" onError={(e) => { e.currentTarget.src = getAvatarUrl(null); }}/></div>}
                                      <div className={`relative max-w-[65%] px-4 py-3 text-[15px] leading-snug break-words ${isMe ? 'bg-[#3797F0] text-white rounded-[22px] rounded-br-none' : 'bg-[#262626] text-white rounded-[22px] rounded-bl-none'}`}>
                                          {msg.messageType === 'image' ? <img src={imageSrc} className="rounded-lg object-cover max-h-[300px] max-w-full" alt="sent" /> : <span>{msg.content}</span>}
                                          <div className={`opacity-0 group-hover:opacity-100 transition-opacity absolute top-1/2 -translate-y-1/2 ${isMe ? 'right-full mr-3' : 'left-full ml-3'} text-[11px] text-[#a8a8a8]`}>{formatTimeMessage(msg.createdAt)}</div>
                                      </div>
                                  </div>
                              </React.Fragment>
                          )
                      })}
                      {isTyping && <div className="flex w-full justify-start items-end gap-2 mb-2"><div className="w-7 h-7 mb-1"><img src={getAvatarUrl(recipient.profilePicture)} className="w-full h-full rounded-full object-cover" /></div><div className="bg-[#262626] rounded-[22px] rounded-bl-none px-4 py-3"><div className="flex gap-1"><div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div><div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div><div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div></div></div></div>}
                      <div ref={messagesEndRef} />
                  </div>

                  <div className="p-4 bg-black">
                      {previewUrl && <div className="mb-2 relative w-fit"><div className="w-16 h-16 rounded-lg overflow-hidden border border-[#363636]"><img src={previewUrl} className="w-full h-full object-cover" alt="preview" /></div><div onClick={clearSelectedFile} className="absolute -top-2 -right-2 bg-gray-800 rounded-full p-1 cursor-pointer"><X size={12} className="text-white" /></div></div>}
                      <div className="relative flex items-center bg-black rounded-[22px] border border-[#262626] px-4 py-1.5 min-h-[44px]">
                          <form onSubmit={handleSendMessage} className="flex-1 flex items-center">
                              <input type="text" className="w-full bg-transparent text-white placeholder-gray-400 text-sm focus:outline-none" placeholder="Nhắn tin..." value={newMessage} onChange={handleInputChange} />
                              {(newMessage.trim() || selectedFile) ? <button type="submit" className="text-[#0095F6] font-semibold text-sm ml-4">Gửi</button> : <div className="flex gap-4 ml-4 text-white"><input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} /><ImageIcon size={24} className="cursor-pointer" onClick={handleImageClick}/></div>}
                          </form>
                      </div>
                  </div>
              </>
          ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-white p-8"><div className="w-[96px] h-[96px] rounded-full border-2 border-white flex items-center justify-center mb-4"><svg aria-label="Direct" fill="currentColor" height="60" role="img" viewBox="0 0 96 96" width="60"><path d="M47.8 3.8c-24.3 0-44 19.7-44 44s19.7 44 44 44 44-19.7 44-44-19.7-44-44-44zm18.4 25.1l-6.8 33.1c-.3 1.5-1.5 2.5-3 2.5-1.3 0-2.5-.8-2.9-2L48 48l-14.5-5.5c-1.3-.4-2.1-1.7-2-3 .2-1.4 1.2-2.4 2.6-2.6l33.1-4.8c1.5-.2 2.8.8 3 2.3.1.5.1.9 0 1.2z"></path></svg></div><h2 className="text-xl font-normal mb-2">Tin nhắn của bạn</h2><p className="text-sm text-gray-400 mb-6 text-center">Gửi ảnh và tin nhắn riêng tư cho bạn bè.</p><button onClick={handleOpenModal} className="bg-[#0095F6] text-white px-4 py-1.5 rounded-lg text-sm font-semibold">Gửi tin nhắn</button></div>
          )}
      </div>

      {showNewMessageModal && (
          <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center" onClick={() => setShowNewMessageModal(false)}><div className="bg-[#262626] w-[400px] h-[500px] rounded-xl flex flex-col overflow-hidden border border-[#363636]" onClick={e => e.stopPropagation()}><div className="flex items-center justify-between p-3 border-b border-[#363636]"><X size={24} className="cursor-pointer text-white" onClick={() => setShowNewMessageModal(false)}/><span className="font-bold text-base text-white">Tin nhắn mới</span><span className="w-6"></span></div><div className="p-3 border-b border-[#363636] flex items-center gap-3"><span className="font-semibold text-base text-white">Tới:</span><input type="text" placeholder="Tìm kiếm..." className="bg-transparent text-white focus:outline-none flex-1 text-sm" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} autoFocus /></div><div className="flex-1 overflow-y-auto custom-scrollbar p-2"><div className="text-sm font-semibold text-white mb-3 px-3 mt-2">{searchTerm ? (isSearching ? "Đang tìm..." : "Kết quả tìm kiếm") : "Gợi ý"}</div>{userListToDisplay.length > 0 ? (userListToDisplay.map((item: any) => {const user = item.searchedUserId || item.user || item.following || item; if (!user || !user.username) return null; return (<div key={user._id} onClick={() => handleCreateConversation(user)} className="flex items-center gap-3 p-3 hover:bg-[#363636] rounded-lg cursor-pointer transition-colors"><div className="w-12 h-12 rounded-full overflow-hidden border border-[#363636]"><img src={getAvatarUrl(user.profilePicture)} className="w-full h-full object-cover" onError={(e) => { e.currentTarget.src = getAvatarUrl(null); }}/></div><div className="flex flex-col"><span className="font-semibold text-sm text-white">{user.fullName || user.username}</span><span className="text-xs text-gray-400">{user.username}</span></div></div>)})) : (<div className="text-gray-400 text-sm text-center mt-4">{searchTerm && !isSearching ? "Không tìm thấy người dùng." : "Không có gợi ý nào."}</div>)}</div></div></div>
      )}
    </div>
  );
}