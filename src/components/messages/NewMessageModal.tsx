import React, { useState, useEffect } from 'react';
import { X, Circle, CheckCircle } from 'lucide-react';
import { searchUsersApi } from '../../apis/user';

interface Props {
    onClose: () => void;
    onSelectUser: (user: any) => void;
}

// Helper lấy URL ảnh
const getProfileUrl = (path: string | null) => {
    if (!path) return "https://i.pinimg.com/736x/c6/e5/65/c6e56503cfdd87da299f72dc416023d4.jpg"; // Ảnh mặc định
    if (path.startsWith('http')) return path;
    return `https://instagram.f8team.dev${path}`;
};

export default function NewMessageModal({ onClose, onSelectUser }: Props) {
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedUser, setSelectedUser] = useState<any>(null); // User đang được chọn

    const accessToken = localStorage.getItem('accessToken') || '';

    // --- LOGIC TÌM KIẾM (DEBOUNCE) ---
    useEffect(() => {
        // Nếu input rỗng -> Clear kết quả
        if (!searchTerm.trim()) {
            setSearchResults([]);
            return;
        }

        // Tạo delay 500ms để không gọi API liên tục khi gõ
        const timeoutId = setTimeout(async () => {
            setIsLoading(true);
            try {
                const res = await searchUsersApi(searchTerm, accessToken);
                // Giả sử API trả về mảng user trong res.data.data hoặc res.data
                const users = res.data.data || res.data || [];
                setSearchResults(users);
            } catch (error) {
                console.error("Lỗi tìm kiếm:", error);
            } finally {
                setIsLoading(false);
            }
        }, 500);

        // Cleanup function: Xóa timeout cũ nếu người dùng gõ tiếp
        return () => clearTimeout(timeoutId);
    }, [searchTerm, accessToken]);

    // Xử lý khi bấm nút "Chat" / "Tiếp"
    const handleNext = () => {
        if (selectedUser) {
            onSelectUser(selectedUser);
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black/70 z-[60] flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-[#262626] w-full max-w-[400px] h-[60vh] md:h-[400px] rounded-xl flex flex-col overflow-hidden shadow-2xl border border-[#363636]">
                
                {/* HEADER */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-[#363636]">
                    <button onClick={onClose}><X size={28} className="text-white hover:text-gray-300" /></button>
                    <span className="font-bold text-base text-white">Tin nhắn mới</span>
                    <button 
                        onClick={handleNext}
                        disabled={!selectedUser}
                        className={`font-semibold text-sm ${selectedUser ? 'text-[#0095F6] hover:text-white' : 'text-gray-500 cursor-not-allowed'}`}
                    >
                        Tiếp
                    </button>
                </div>

                {/* INPUT SEARCH */}
                <div className="flex items-center gap-3 px-4 py-2 border-b border-[#363636]">
                    <span className="font-semibold text-base text-white">Tới:</span>
                    <input 
                        type="text" 
                        placeholder="Tìm kiếm..." 
                        className="bg-transparent border-none outline-none text-white flex-1 text-sm placeholder-gray-400 h-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        autoFocus
                    />
                </div>

                {/* LIST KẾT QUẢ */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
                    {/* Label Gợi ý */}
                    <div className="px-2 py-2 text-sm font-semibold text-white">
                        {searchTerm ? "Kết quả tìm kiếm" : "Gợi ý"}
                    </div>

                    {isLoading ? (
                        <div className="flex justify-center py-4">
                            <div className="w-6 h-6 border-2 border-gray-500 border-t-white rounded-full animate-spin"></div>
                        </div>
                    ) : (
                        searchResults.length > 0 ? (
                            searchResults.map((user: any) => (
                                <div 
                                    key={user._id} 
                                    onClick={() => setSelectedUser(user)}
                                    className="flex items-center justify-between px-2 py-2 hover:bg-[#363636] rounded-lg cursor-pointer transition-colors"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-11 h-11 rounded-full overflow-hidden border border-[#363636]">
                                            <img src={getProfileUrl(user.profilePicture)} className="w-full h-full object-cover" />
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-sm font-semibold text-white">{user.fullName || user.username}</span>
                                            <span className="text-xs text-gray-400">{user.username}</span>
                                        </div>
                                    </div>
                                    
                                    {/* Radio Button mô phỏng */}
                                    <div className="pr-2">
                                        {selectedUser?._id === user._id ? (
                                            <CheckCircle size={24} className="text-white fill-[#0095F6]" />
                                        ) : (
                                            <Circle size={24} className="text-gray-500" />
                                        )}
                                    </div>
                                </div>
                            ))
                        ) : (
                            searchTerm && <div className="text-center text-gray-400 text-sm mt-4">Không tìm thấy tài khoản nào.</div>
                        )
                    )}
                </div>
            </div>
        </div>
    );
}