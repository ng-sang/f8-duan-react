import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { getFollowersApi, getFollowingApi, followUserApi, unfollowUserApi } from '../../apis/follow';

interface Props {
    userId: string;
    onClose: () => void;
    onUpdate?: () => void;
    onUserClick?: (id: string) => void;
}

const getMediaUrl = (path: string | null) => {
    if (!path) return "https://i.pinimg.com/736x/c6/e5/65/c6e56503cfdd87da299f72dc416023d4.jpg";
    if (path.startsWith('http')) return path;
    return `https://instagram.f8team.dev${path}`;
};

export default function FollowersModal({ userId, onClose, onUpdate, onUserClick }: Props) {
    const [followers, setFollowers] = useState<any[]>([]);
    const [myFollowingIds, setMyFollowingIds] = useState<Set<string>>(new Set()); // Lưu ID những người mình đang follow
    const [isLoading, setIsLoading] = useState(true);
    const [processingIds, setProcessingIds] = useState<Set<string>>(new Set()); // Để disable nút khi đang bấm

    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    const currentUserId = currentUser._id || currentUser.id;

    useEffect(() => {
        const fetchData = async () => {
            if (!userId) return;
            setIsLoading(true);
            try {
                // 1. Lấy danh sách người theo dõi của User này
                const followersRes = await getFollowersApi(userId);
                const followersData = followersRes.data.data || followersRes.data;
                const followersList = Array.isArray(followersData) ? followersData : (followersData.followers || []);
                setFollowers(followersList);

                // 2. Lấy danh sách mình đang theo dõi (để biết nút hiển thị là gì)
                if (currentUserId) {
                    const myFollowingRes = await getFollowingApi(currentUserId);
                    const myFollowingData = myFollowingRes.data.data || myFollowingRes.data;
                    const myFollowingList = Array.isArray(myFollowingData) ? myFollowingData : (myFollowingData.following || []);
                    
                    // Tạo Set chứa ID những người mình đã follow
                    const ids = new Set<string>();
                    myFollowingList.forEach((item: any) => {
                        const id = item.following?._id || item.user?._id || item._id;
                        if (id) ids.add(id);
                    });
                    setMyFollowingIds(ids);
                }
            } catch (error) {
                console.error("Lỗi tải dữ liệu:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, [userId, currentUserId]);

    const handleFollowToggle = async (targetId: string) => {
        if (processingIds.has(targetId)) return; // Chặn spam click

        // Thêm vào danh sách đang xử lý
        setProcessingIds(prev => new Set(prev).add(targetId));

        const isFollowing = myFollowingIds.has(targetId);
        try {
            if (isFollowing) {
                await unfollowUserApi(targetId);
                // Xóa khỏi danh sách đã follow
                setMyFollowingIds(prev => {
                    const newSet = new Set(prev);
                    newSet.delete(targetId);
                    return newSet;
                });
            } else {
                await followUserApi(targetId);
                // Thêm vào danh sách đã follow
                setMyFollowingIds(prev => new Set(prev).add(targetId));
            }
            if (onUpdate) onUpdate(); // Báo ra ngoài để cập nhật số liệu nếu cần
        } catch (error) {
            console.error("Lỗi follow/unfollow:", error);
        } finally {
            // Xóa khỏi danh sách đang xử lý
            setProcessingIds(prev => {
                const newSet = new Set(prev);
                newSet.delete(targetId);
                return newSet;
            });
        }
    };

    const handleUserClick = (targetId: string) => {
        if (onUserClick) onUserClick(targetId);
    };

    return (
        <div className="fixed inset-0 bg-black/65 z-[60] flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
            <div 
                className="bg-[#262626] w-[400px] h-[400px] rounded-xl flex flex-col overflow-hidden border border-[#363636]"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-3 border-b border-[#363636]">
                    <div className="w-8"></div>
                    <span className="font-bold text-base text-white">Người theo dõi</span>
                    <X size={24} className="cursor-pointer text-white hover:text-gray-300" onClick={onClose} />
                </div>

                {/* List */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
                    {isLoading ? (
                        <div className="flex justify-center py-6">
                            <div className="w-6 h-6 border-2 border-gray-500 border-t-white rounded-full animate-spin"></div>
                        </div>
                    ) : followers.length > 0 ? (
                        followers.map((item: any) => {
                            if (!item) return null;
                            
                            // Lấy thông tin user 
                            const user = item.follower || item;
                            if (!user || !user._id) return null;

                            const isMe = user._id === currentUserId;
                            const isFollowing = myFollowingIds.has(user._id);
                            const isProcessing = processingIds.has(user._id);

                            return (
                                <div key={item._id || user._id} className="flex items-center justify-between p-2 hover:bg-[#1a1a1a] rounded-lg transition-colors">
                                    {/* Info - Click vào đây để xem profile */}
                                    <div 
                                        className="flex items-center gap-3 cursor-pointer flex-1"
                                        onClick={() => handleUserClick(user._id)}
                                    >
                                        <div className="w-11 h-11 rounded-full overflow-hidden border border-[#363636] flex-shrink-0">
                                            <img 
                                                src={getMediaUrl(user.profilePicture)} 
                                                className="w-full h-full object-cover" 
                                                onError={(e) => e.currentTarget.src = getMediaUrl(null)}
                                            />
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="font-semibold text-sm text-white truncate max-w-[180px]">
                                                {user.username}
                                            </span>
                                            <span className="text-xs text-gray-400 truncate max-w-[180px]">
                                                {user.fullName || user.username}
                                            </span>
                                        </div>
                                    </div>
                                    
                                    {/* Nút Follow - Không hiện nếu là chính mình */}
                                    {!isMe && (
                                        <button 
                                            onClick={() => handleFollowToggle(user._id)}
                                            disabled={isProcessing}
                                            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 ${
                                                isFollowing 
                                                    ? "bg-[#363636] text-white border border-[#555] hover:bg-[#262626]" 
                                                    : "bg-[#0095F6] text-white hover:bg-[#1877F2]"
                                            }`}
                                        >
                                            {isProcessing ? "..." : (isFollowing ? "Đang theo dõi" : "Theo dõi")}
                                        </button>
                                    )}
                                </div>
                            );
                        })
                    ) : (
                        <div className="text-center text-gray-400 text-sm py-10">
                            Chưa có người theo dõi nào.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}