import React, { useEffect, useState, useRef } from 'react';
import { X, Maximize2, Image as ImageIcon, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { io, Socket } from 'socket.io-client';

// Import API
import { 
    getConversationsApi, 
    getMessagesApi, 
    sendTextMessageApi, 
    sendImageMessageApi, 
    createConversationApi 
} from '../../apis/message';

interface Props {
    recipientUser: any;
    currentUser: any;
    onClose: () => void;
}

const SOCKET_URL = "https://instagram.f8team.dev";

const getMediaUrl = (path: string | null) => {
    if (!path) return "https://i.pinimg.com/736x/c6/e5/65/c6e56503cfdd87da299f72dc416023d4.jpg";
    if (path.startsWith('http') || path.startsWith('blob:') || path.startsWith('data:')) return path;
    return `https://instagram.f8team.dev${path}`;
};

const getSenderId = (msg: any) => {
    if (!msg) return null;
    if (msg.senderId && typeof msg.senderId === 'object') return msg.senderId._id;
    return msg.senderId || msg.sender?._id || msg.sender;
};

export default function MiniChatBox({ recipientUser, currentUser, onClose }: Props) {
    const navigate = useNavigate();
    const [isMinimized, setIsMinimized] = useState(false);
    const [messages, setMessages] = useState<any[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [conversationId, setConversationId] = useState<string | null>(null);
    const [socket, setSocket] = useState<Socket | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    
    const fileInputRef = useRef<HTMLInputElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // 1. Socket Connection
    useEffect(() => {
        const accessToken = localStorage.getItem('accessToken');
        if (accessToken) {
            const newSocket = io(SOCKET_URL, {
                auth: { token: accessToken },
                transports: ['websocket', 'polling']
            });
            setSocket(newSocket);
            newSocket.on("new_message", (msg: any) => {
                const msgConvId = typeof msg.conversationId === 'object' ? msg.conversationId._id : msg.conversationId;
                if (String(msgConvId) === String(conversationId)) {
                    setMessages(prev => prev.some(m => m._id === msg._id) ? prev : [...prev, msg]);
                }
            });
            return () => { newSocket.disconnect(); };
        }
    }, [conversationId]);

    // 2. Initial Data for MiniChat
    useEffect(() => {
        const initChat = async () => {
            if (!recipientUser?._id) return;
            try {
                const res = await getConversationsApi();
                const list = res.data.data?.conversations || res.data.data || [];
                const existingConv = list.find((c: any) => 
                    c.participants?.some((p: any) => p._id === recipientUser._id)
                );

                if (existingConv) {
                    setConversationId(existingConv._id);
                    const msgRes = await getMessagesApi(existingConv._id);
                    const msgData = msgRes.data.data?.messages || msgRes.data.data || [];
                    setMessages([...msgData].sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()));
                } else {
                    const createRes = await createConversationApi(recipientUser._id);
                    setConversationId(createRes.data.data._id);
                }
            } catch (error) { console.error(error); } 
            finally { setIsLoading(false); }
        };
        initChat();
    }, [recipientUser]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, previewUrl, isMinimized]);

    // 3. LOGIC PHÓNG TO: CALL 2 API NHƯ YÊU CẦU
    const handleExpandChat = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (conversationId) {
            try {
                // Bước 1: Gọi đồng thời 2 API để đồng bộ dữ liệu mới nhất
                console.log("Syncing data before expand...");
                await Promise.all([
                    getConversationsApi(),
                    getMessagesApi(conversationId)
                ]);

                // Bước 2: Lưu ID vào localStorage cho trang lớn
                localStorage.setItem('activeConvId', conversationId);

                // Bước 3: Chuyển trang
                navigate('/messages');

                // Bước 4: Đóng MiniChat
                onClose();
            } catch (error) {
                console.error("Lỗi đồng bộ API khi phóng to:", error);
                // Vẫn chuyển trang kể cả khi API pre-fetch lỗi để trang lớn tự load lại
                localStorage.setItem('activeConvId', conversationId);
                navigate('/messages');
                onClose();
            }
        }
    };

    // 4. Handlers
    const handleSendMessage = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if ((!newMessage.trim() && !selectedFile) || !conversationId) return;
        const tempId = Date.now().toString();
        const fileToSend = selectedFile;
        const textToSend = newMessage;
        setNewMessage(''); setSelectedFile(null); setPreviewUrl(null);

        try {
            if (fileToSend) {
                const optImg = { _id: tempId, senderId: currentUser._id, messageType: 'image', imageUrl: previewUrl, createdAt: new Date().toISOString() };
                setMessages(prev => [...prev, optImg]);
                await sendImageMessageApi(conversationId, recipientUser._id, fileToSend);
            }
            if (textToSend.trim()) {
                const optText = { _id: tempId + 't', senderId: currentUser._id, content: textToSend, messageType: 'text', createdAt: new Date().toISOString() };
                if (!fileToSend) setMessages(prev => [...prev, optText]);
                await sendTextMessageApi(conversationId, recipientUser._id, textToSend);
            }
        } catch (error) { console.error(error); }
    };

    if (isMinimized) {
        return (
            <div className="fixed bottom-0 right-20 w-[300px] bg-[#262626] border border-[#363636] rounded-t-lg p-3 flex items-center justify-between cursor-pointer z-[100] shadow-lg" onClick={() => setIsMinimized(false)}>
                <div className="flex items-center gap-2">
                    <img src={getMediaUrl(recipientUser.profilePicture)} className="w-6 h-6 rounded-full object-cover" alt="avatar"/>
                    <span className="font-semibold text-white text-sm truncate">{recipientUser.username}</span>
                </div>
                <X size={18} className="text-white" onClick={(e) => { e.stopPropagation(); onClose(); }}/>
            </div>
        );
    }

    return (
        <div className="fixed bottom-0 right-20 w-[330px] h-[450px] bg-black border border-[#262626] rounded-t-lg flex flex-col z-[100] shadow-2xl animate-slide-up font-sans">
            <div className="h-[45px] bg-[#262626] flex items-center justify-between px-3 border-b border-[#363636] rounded-t-lg cursor-pointer" onClick={() => setIsMinimized(true)}>
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full overflow-hidden border border-gray-600">
                        <img src={getMediaUrl(recipientUser.profilePicture)} className="w-full h-full object-cover" alt="avatar"/>
                    </div>
                    <div className="flex flex-col">
                        <span className="font-semibold text-white text-sm">{recipientUser.username}</span>
                        <span className="text-[10px] text-green-500 font-bold">• Đang hoạt động</span>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <Maximize2 size={18} className="text-white hover:text-blue-400 cursor-pointer" onClick={handleExpandChat} title="Mở trang chat lớn"/>
                    <X size={20} className="text-white hover:text-red-500 cursor-pointer" onClick={(e) => { e.stopPropagation(); onClose(); }}/>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 custom-scrollbar flex flex-col gap-2 bg-black">
                {isLoading ? (
                    <div className="flex justify-center mt-10"><div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div></div>
                ) : (
                    messages.map((msg, idx) => {
                        const isMe = String(getSenderId(msg)) === String(currentUser?._id);
                        const isImage = msg.messageType === 'image' || msg.imageUrl;
                        return (
                            <div key={idx} className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[75%] px-3 py-2 text-sm break-words ${isImage ? 'bg-transparent p-0' : isMe ? 'bg-[#0095F6] text-white rounded-l-2xl rounded-tr-2xl' : 'bg-[#262626] text-white rounded-r-2xl rounded-tl-2xl'}`}>
                                    {isImage ? <img src={getMediaUrl(msg.imageUrl || msg.content)} className="rounded-lg max-h-[180px] object-cover border border-[#262626]" alt="sent"/> : <span>{msg.content}</span>}
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="p-3 bg-black border-t border-[#262626]">
                {previewUrl && <div className="mb-2 relative w-fit"><img src={previewUrl} className="w-14 h-14 rounded-lg object-cover border border-[#363636]"/><div onClick={() => { setSelectedFile(null); setPreviewUrl(null); }} className="absolute -top-2 -right-2 bg-gray-700 rounded-full p-0.5 cursor-pointer"><X size={12} className="text-white"/></div></div>}
                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if(f){setSelectedFile(f); setPreviewUrl(URL.createObjectURL(f));}}} />
                    <ImageIcon size={24} className="text-white cursor-pointer" onClick={() => fileInputRef.current?.click()} />
                    <div className="flex-1 bg-[#262626] rounded-full px-3 py-1.5 focus-within:border-gray-500 border border-transparent">
                        <input type="text" className="bg-transparent border-none outline-none text-white text-sm w-full" placeholder="Nhắn tin..." value={newMessage} onChange={(e) => setNewMessage(e.target.value)} />
                    </div>
                    {(newMessage.trim() || selectedFile) && <button type="submit" className="text-[#0095F6] font-bold text-sm"><Send size={20}/></button>}
                </form>
            </div>
        </div>
    );
}