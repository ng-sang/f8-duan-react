import React, { useEffect, useState } from 'react';
import { getExplorePostsApi } from '../../apis/post';
import { Heart, MessageCircle, PlayCircle, Image as ImageIcon } from 'lucide-react';
import PostDetailModal from '../profile/PostDetailModal';

const getMediaUrl = (path: string | null) => {
    if (!path) return "";
    if (path.startsWith('http')) return path;
    return `https://instagram.f8team.dev${path}`;
};

export default function ExplorePage() {
    const [posts, setPosts] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

    useEffect(() => {
        const fetchExplore = async () => {
            setIsLoading(true);
            try {
                const res = await getExplorePostsApi(1, 20);
                const exploreList = res.data?.data?.posts || [];
                setPosts(exploreList);
            } catch (error) {
                console.error("❌ Lỗi khi tải bài viết khám phá:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchExplore();
    }, []);

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-full min-h-[50vh]">
                <div className="w-8 h-8 border-4 border-gray-500 border-t-white rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="max-w-[935px] mx-auto pt-4 md:pt-8 px-1 md:px-4 pb-10 min-h-screen bg-black">
            <div className="grid grid-cols-3 gap-[2px] md:gap-4">
                {posts.map((post: any) => (
                    <div
                        key={post._id}
                        className="relative aspect-square cursor-pointer group bg-[#1c1c1c] overflow-hidden"

                        onClick={() => setSelectedPostId(post._id)}
                    >
                        {post.mediaType === "video" ? (
                            <video
                                src={getMediaUrl(post.video)}
                                className="w-full h-full object-cover"
                                autoPlay

                                muted
                                loop
                                playsInline
                            />
                        ) : (
                            <img
                                src={getMediaUrl(post.image)}
                                className="w-full h-full object-cover"
                                alt="explore"
                            />
                        )}

                        {/* Overlay Like/Comment */}
                        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 md:gap-6 z-10 text-white font-bold">
                            <div className="flex items-center gap-1 md:gap-2">
                                <Heart fill="white" size={18} />
                                <span>{post.likes || 0}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <MessageCircle fill="white" size={18} />
                                <span>{post.comments || 0}</span>
                            </div>
                        </div>

                        {/* Icon loại Media góc trên */}
                        <div className="absolute top-2 right-2 text-white drop-shadow-md z-20">
                            {post.mediaType === "video" ? <PlayCircle size={20} fill="white" stroke="transparent" /> : <ImageIcon size={18} />}
                        </div>
                    </div>
                ))}
            </div>

            {/* HIỂN THỊ MODAL CHI TIẾT */}
            {selectedPostId && (
                <PostDetailModal
                    postId={selectedPostId}
                    onClose={() => setSelectedPostId(null)}
                />
            )}
        </div>
    );
}