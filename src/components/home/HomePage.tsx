import React, { useEffect, useState } from 'react';
import { Heart, MessageCircle, Bookmark, MoreHorizontal, Send, Volume2, VolumeX } from 'lucide-react';

// Import API bài viết và user
import { getSuggestedUsersApi } from '../../apis/user';
import { getNewsfeedApi } from '../../apis/post';
// Cập nhật import từ file follow.ts theo yêu cầu của bạn
import { followUserApi, unfollowUserApi } from '../../apis/follow';

// Import Modal chi tiết
import PostDetailModal from '../profile/PostDetailModal';

interface Props {
    onNavigate: (page: string) => void;
}

const getMediaUrl = (path: string | null) => {
    if (!path) return "";
    if (path.startsWith('http')) return path;
    return `https://instagram.f8team.dev${path}`;
};

export default function HomePage({ onNavigate }: Props) {
    const [suggestedUsers, setSuggestedUsers] = useState<any[]>([]);
    const [feedPosts, setFeedPosts] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
    const [focusVideoId, setFocusVideoId] = useState<string | null>(null);

    useEffect(() => {
        const fetchHomeData = async () => {
            const token = localStorage.getItem('accessToken');
            if (!token) return;

            setIsLoading(true);
            try {
                const [suggestedRes, feedRes] = await Promise.all([
                    getSuggestedUsersApi(5),
                    getNewsfeedApi(20, 0)
                ]);

                setSuggestedUsers(suggestedRes.data?.data || []);
                setFeedPosts(feedRes.data?.data?.posts || []);

            } catch (error) {
                console.error("❌ Lỗi tải dữ liệu trang chủ:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchHomeData();
    }, []);

    const handleUserClick = (userId: string) => {
        if (typeof onNavigate === 'function') {
            localStorage.setItem('currentProfileId', userId);
            onNavigate('profile');
        }
    };

    // --- LOGIC FOLLOW / UNFOLLOW TỪ FOLLOW.TS ---
    const handleFollowToggle = async (user: any) => {
        try {
            if (user.isFollowed) {
                await unfollowUserApi(user._id);
                console.log(`✅ Unfollowed: ${user.username}`);
            } else {
                await followUserApi(user._id);
                console.log(`✅ Followed: ${user.username}`);
            }

            // Cập nhật UI ngay lập tức
            setSuggestedUsers(prev => prev.map(u => 
                u._id === user._id ? { ...u, isFollowed: !u.isFollowed } : u
            ));
        } catch (error) {
            console.error("❌ Lỗi khi thay đổi trạng thái theo dõi:", error);
        }
    };

    const handleToggleAudio = (e: React.MouseEvent, postId: string) => {
        e.stopPropagation();
        setFocusVideoId(focusVideoId === postId ? null : postId);
    };

    if (isLoading) return (
        <div className="flex justify-center items-center h-full pt-20">
            <div className="w-8 h-8 border-2 border-gray-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
    );
    console.log(feedPosts);
    
    return (
        <div className="max-w-[1000px] mx-auto flex justify-center gap-8 pt-8 px-4 bg-white dark:bg-black min-h-screen transition-colors duration-300">
            
            {/* CỘT NEWSFEED (TRÁI) */}
            <div className="flex-1 max-w-[470px] space-y-8">
                {feedPosts.length > 0 ? (
                    feedPosts.map((post: any) => {
                        const isFocusing = focusVideoId === post._id;
                        return (
                            <div key={post._id} className="border-b border-gray-200 dark:border-[#262626] pb-6 mb-2">
                                <div className="flex items-center justify-between mb-3 px-1">
                                    <div className="flex items-center gap-3">
                                        <div 
                                            className="w-8 h-8 rounded-full overflow-hidden border border-gray-200 cursor-pointer"
                                            onClick={() => handleUserClick(post.userId?.video
)}
                                        >
                                           <img 
  src={post.image ? `https://instagram.f8team.dev${post.image}` : "https://picsum.photos/200"} 
  className="w-full h-full object-cover" 
  alt="post content" 
/>
                                        </div>
                                        <span 
                                            className="font-semibold text-sm hover:text-gray-500 cursor-pointer text-black dark:text-white"
                                            onClick={() => handleUserClick(post.userId?._id)}
                                        >
                                            {post.userId?.username}
                                        </span>
                                    </div>
                                    <MoreHorizontal size={20} className="cursor-pointer text-gray-500" />
                                </div>

                                <div 
                                    className="relative rounded-[4px] border border-gray-200 dark:border-[#262626] overflow-hidden bg-black flex items-center min-h-[300px] cursor-pointer group"
                                    onClick={() => setSelectedPostId(post._id)}
                                >
                                    {post.mediaType === "video" || post.video ? (
                                        <>
                                            <video 
                                                src={getMediaUrl(post.video)} 
                                                className="w-full h-full" 
                                                autoPlay 
                                                muted={!isFocusing} 
                                                loop 
                                                playsInline 
                                            />
                                            <div 
                                                className="absolute bottom-3 right-3 z-30 bg-black/60 p-1.5 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                                onClick={(e) => handleToggleAudio(e, post._id)}
                                            >
                                                {isFocusing ? <Volume2 size={14} /> : <VolumeX size={14} />}
                                            </div>
                                        </>
                                    ) : (
                                        <img src={getMediaUrl(post.image)} className="w-full h-full object-contain" alt="post" />
                                    )}
                                </div>

                                <div className="flex items-center justify-between py-3 px-1">
                                    <div className="flex items-center gap-4 text-black dark:text-white">
                                        <Heart size={24} className="cursor-pointer hover:scale-110 transition-transform" />
                                        <MessageCircle 
                                            size={24} 
                                            className="cursor-pointer hover:scale-110 transition-transform" 
                                            onClick={() => setSelectedPostId(post._id)} 
                                        />
                                        <Send size={24} className="cursor-pointer hover:scale-110 transition-transform" />
                                    </div>
                                    <Bookmark size={24} className="cursor-pointer text-black dark:text-white hover:scale-110 transition-transform" />
                                </div>

                                <div className="px-1 space-y-1.5 text-black dark:text-white">
                                    <p className="font-semibold text-sm">{post.likes || 0} lượt thích</p>
                                    <div className="text-sm leading-tight">
                                        <span className="font-semibold mr-2 cursor-pointer" onClick={() => handleUserClick(post.userId?._id)}>
                                            {post.userId?.username}
                                        </span>
                                        <span>{post.caption}</span>
                                    </div>
                                    <p 
                                        className="text-gray-500 text-sm cursor-pointer mt-1 hover:text-gray-400"
                                        onClick={() => setSelectedPostId(post._id)}
                                    >
                                        Xem tất cả {post.comments || 0} bình luận
                                    </p>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="text-center py-20 text-gray-400 italic">Bảng tin hiện đang trống.</div>
                )}
            </div>

            {/* CỘT GỢI Ý (SUGGESTED - PHẢI) */}
            <div className="hidden lg:block w-[320px] pt-4 text-black dark:text-white">
                <div className="flex items-center justify-between mb-4">
                    <span className="text-gray-500 font-semibold text-sm">Gợi ý cho bạn</span>
                    <button className="text-xs font-bold hover:text-gray-400">Xem tất cả</button>
                </div>

                <div className="space-y-4">
                    {suggestedUsers.map((user: any) => (
                        <div key={user._id} className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div 
                                    className="w-8 h-8 rounded-full overflow-hidden cursor-pointer border border-gray-100 dark:border-gray-800"
                                    onClick={() => handleUserClick(user._id)}
                                > 
                                    <img src={user.profilePicture ? `https://instagram.f8team.dev${user.profilePicture}` : "https://picsum.photos/200"} className="w-full h-full object-cover" alt="suggest" />
                                </div>
                                <div className="flex flex-col">
                                    <span 
                                        className="text-sm font-semibold truncate w-32 cursor-pointer hover:underline"
                                        onClick={() => handleUserClick(user._id)}
                                    >
                                        {user.username}
                                    </span>
                                    <span className="text-[12px] text-gray-500">Gợi ý cho bạn</span>
                                </div>
                            </div>
                            
                            <button 
                                className={`text-xs font-bold transition-colors ${user.isFollowed ? 'text-gray-400' : 'text-[#0095f6] hover:text-[#1877f2]'}`}
                                onClick={() => handleFollowToggle(user)}
                            >
                                {user.isFollowed ? 'Đang theo dõi' : 'Theo dõi'}
                            </button>
                        </div>
                    ))}
                </div>
                
                <footer className="mt-8 text-[12px] text-gray-400 uppercase tracking-tight">
                    © 2026 INSTAGRAM FROM F8
                </footer>
            </div>

            {/* MODAL CHI TIẾT BÀI VIẾT */}
            {selectedPostId && (
                <PostDetailModal 
                    postId={selectedPostId} 
                    onClose={() => setSelectedPostId(null)} 
                />
            )}
        </div>
    );
}