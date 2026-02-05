import React, { useEffect, useState, useRef } from 'react';

import { 
    getPostDetailsApi, 
    getPostCommentsApi, 
    likePostApi, 
    unlikePostApi, 
    likeCommentApi, 
    unlikeCommentApi,
    savePostApi,
    unsavePostApi,
    createCommentApi,
    updateCommentApi, 
    deleteCommentApi,
    deletePostApi,
    updatePostApi,
    createReplyCommentApi 
} from '../../apis/post';

import { X, Heart, MoreHorizontal, Bookmark } from 'lucide-react';

interface Props {
    postId: string;
    onClose: () => void;
    onNavigate?: (page: string) => void;
    onPostDeleted?: () => void;
    onPostUpdated?: () => void;
}

const getFullUrl = (path: string | null | undefined) => {
    if (!path) return "https://i.pinimg.com/736x/c6/e5/65/c6e56503cfdd87da299f72dc416023d4.jpg";
    if (path.startsWith('http')) return path;
    return `https://instagram.f8team.dev${path}`;
};

const formatTimeAgo = (isoString: string) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return isNaN(date.getTime()) ? '' : date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
};

const getCommentUser = (cmt: any) => {
    return cmt.user || cmt.userId || cmt.author || { username: 'Unknown', profilePicture: null, _id: '' };
};

// --- COMPONENT CON: COMMENT ITEM ---
const CommentItem = ({ 
    data, 
    isReply = false, 
    currentUserId, 
    onNavigate, 
    onLike, 
    onOpenOptions,
    // Props cho Edit
    editingId, editText, setEditText, onCancelEdit, onSaveEdit,
    // Props cho Reply 
    replyingId, replyContent, setReplyContent, onReplyClick, onCancelReply, onSubmitReply
}: any) => {
    const user = getCommentUser(data);
    const isOwner = user._id === currentUserId; 
    const isEditing = editingId === data._id;
    const isReplying = replyingId === data._id; // Kiểm tra xem có đang trả lời comment này không

    return (
        <div className={`flex gap-3 items-start group ${isReply ? 'mt-3' : 'mb-4'}`}>
            <div 
                className={`${isReply ? 'w-6 h-6' : 'w-8 h-8'} rounded-full overflow-hidden flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity`}
                onClick={(e) => { e.stopPropagation(); onNavigate(user._id); }}
            >
                <img src={getFullUrl(user.profilePicture)} className="w-full h-full object-cover" onError={(e) => e.currentTarget.src = getFullUrl(null)} />
            </div>
            
            <div className="flex-1 text-sm">
                {/* --- CHẾ ĐỘ CHỈNH SỬA --- */}
                {isEditing ? (
                    <div className="flex flex-col gap-2">
                        <input 
                            type="text" 
                            className="bg-[#262626] text-white px-3 py-1 rounded outline-none border border-gray-600 focus:border-white" 
                            value={editText} 
                            onChange={(e) => setEditText(e.target.value)} 
                            autoFocus 
                            onClick={(e) => e.stopPropagation()}
                        />
                        <div className="flex gap-2 text-xs font-semibold">
                            <span className="text-gray-400 cursor-pointer hover:text-white" onClick={(e) => { e.stopPropagation(); onCancelEdit(); }}>Hủy</span>
                            <span className="text-[#0095F6] cursor-pointer hover:text-white" onClick={(e) => { e.stopPropagation(); onSaveEdit(data._id); }}>Lưu</span>
                        </div>
                    </div>
                ) : (
                    /* --- CHẾ ĐỘ HIỂN THỊ BÌNH THƯỜNG --- */
                    <>
                        <div className="inline-block">
                            <span className="font-semibold mr-2 text-white cursor-pointer hover:text-gray-300" onClick={(e) => { e.stopPropagation(); onNavigate(user._id); }}>
                                {user.username}
                            </span>
                            <span className="text-[#F5F5F5] font-light">{data.content}</span>
                        </div>
                        <div className="flex items-center gap-3 mt-1 text-xs text-gray-500 font-semibold">
                            <span>{formatTimeAgo(data.createdAt)}</span>
                            {data.likes > 0 && <span>{data.likes} lượt thích</span>}
                            
                            {/* NÚT TRẢ LỜI */}
                            <span 
                                className="cursor-pointer hover:text-gray-300"
                                onClick={(e) => { e.stopPropagation(); onReplyClick(data._id, user.username); }}
                            >
                                Trả lời
                            </span>

                            {isOwner && (
                                <MoreHorizontal size={16} className="opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white hover:text-gray-400" onClick={(e) => { e.stopPropagation(); onOpenOptions(data); }} />
                            )}
                        </div>

                        {/* --- FORM TRẢ LỜI (HIỆN KHI BẤM TRẢ LỜI) --- */}
                        {isReplying && (
                            <form 
                                onSubmit={(e) => { e.preventDefault(); onSubmitReply(data._id); }} 
                                className="mt-3 flex items-center gap-2 animate-fade-in"
                            >
                                <input 
                                    type="text" 
                                    className="bg-transparent border-b border-gray-600 text-white text-sm py-1 px-1 flex-1 focus:border-white outline-none"
                                    placeholder={`Trả lời ${user.username}...`}
                                    value={replyContent}
                                    onChange={(e) => setReplyContent(e.target.value)}
                                    autoFocus
                                    onClick={(e) => e.stopPropagation()}
                                />
                                <button 
                                    type="submit" 
                                    disabled={!replyContent.trim()}
                                    className="text-[#0095F6] text-xs font-bold disabled:opacity-50 hover:text-white"
                                >
                                    Đăng
                                </button>
                                <X size={14} className="text-gray-400 cursor-pointer hover:text-white" onClick={(e) => { e.stopPropagation(); onCancelReply(); }}/>
                            </form>
                        )}
                    </>
                )}
            </div>
            
            {/* TIM LIKE */}
            {!isEditing && (
                <Heart 
                    size={12} 
                    onClick={(e) => { e.stopPropagation(); onLike(data._id, data.isLiked, data.likes || 0); }} 
                    fill={data.isLiked ? "#ff3040" : "none"} 
                    className={`mt-2 cursor-pointer flex-shrink-0 transition-transform active:scale-90 ${data.isLiked ? "text-[#ff3040]" : "text-gray-400 hover:text-gray-200"}`} 
                />
            )}
        </div>
    );
};

export default function PostDetailModal({ postId, onClose, onPostDeleted, onPostUpdated }: Props) {
    const [post, setPost] = useState<any>(null);
    const [comments, setComments] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isMuted, setIsMuted] = useState(false); 
    const [isLiking, setIsLiking] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    
    // Comment chính (Footer input)
    const [commentText, setCommentText] = useState('');
    const [isPostingComment, setIsPostingComment] = useState(false);
    const [expandedComments, setExpandedComments] = useState<Set<string>>(new Set());
    
    // Modal Options
    const [optionsModalVisible, setOptionsModalVisible] = useState(false);
    const [targetType, setTargetType] = useState<'comment' | 'post' | null>(null);
    const [targetObject, setTargetObject] = useState<any>(null);

    // Edit Comment
    const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
    const [editCommentText, setEditCommentText] = useState('');

    // Edit Post
    const [isEditingPost, setIsEditingPost] = useState(false);
    const [editPostCaption, setEditPostCaption] = useState('');

    //  REPLY STATE
    const [replyingCommentId, setReplyingCommentId] = useState<string | null>(null);
    const [replyContent, setReplyContent] = useState('');

    const accessToken = localStorage.getItem('accessToken') || '';
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    const currentUserId = currentUser._id || currentUser.id;
    const commentsEndRef = useRef<HTMLDivElement>(null);

    // Fetch Data
    useEffect(() => {
        const fetchData = async () => {
            if (!postId) return;
            setIsLoading(true);
            try {
                const detailRes = await getPostDetailsApi(postId, accessToken);
                const detailData = detailRes.data.data || detailRes.data;
                setPost(detailData);
                setEditPostCaption(detailData.caption || '');

                const commentsRes = await getPostCommentsApi(postId, 50, 0); 
                const commentsData = commentsRes.data.data || commentsRes.data;
                const finalComments = Array.isArray(commentsData) ? commentsData : (commentsData.comments || []);
                setComments(finalComments);
            } catch (error) { console.error(error); } finally { setIsLoading(false); }
        };
        fetchData();
    }, [postId, accessToken]);

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) onClose();
    };

    const handleNavigateToProfile = (userId: string) => {
        if (!userId) return;
        localStorage.setItem('currentProfileId', userId);
        window.location.href = `/profile/${userId}`; 
    };

    // ---  XỬ LÝ REPLY ---
    const handleReplyClick = (commentId: string, username: string) => {
        setReplyingCommentId(commentId);
        setReplyContent(`@${username} `); // Tự động tag tên user
    };

    const handleCancelReply = () => {
        setReplyingCommentId(null);
        setReplyContent('');
    };

    const handleSubmitReply = async (parentCommentId: string) => {
        if (!replyContent.trim() || !accessToken) return;
        
        // 1. Tạo object reply tạm thời (Optimistic UI)
        const tempId = Date.now().toString();
        const newReply = {
            _id: tempId,
            content: replyContent,
            user: currentUser,
            createdAt: new Date().toISOString(),
            likes: 0,
            isLiked: false,
            replies: []
        };

        // 2. Cập nhật state UI ngay lập tức
        const addReplyRecursive = (list: any[]): any[] => {
            return list.map(c => {
                if (c._id === parentCommentId) {
                    // Nếu là comment cha được chọn -> Thêm reply vào mảng replies
                    return { 
                        ...c, 
                        replies: [...(c.replies || []), newReply] 
                    };
                }
                if (c.replies && c.replies.length > 0) {
                    return { ...c, replies: addReplyRecursive(c.replies) };
                }
                return c;
            });
        };

        setComments(prev => addReplyRecursive(prev));
        // Tự động mở rộng comment cha để thấy reply mới
        setExpandedComments(prev => new Set(prev).add(parentCommentId));
        
        // Reset form
        handleCancelReply();

        // 3. Gọi API thật
        try {
            await createReplyCommentApi(postId, parentCommentId, newReply.content, accessToken);
            // Có thể reload lại comment nếu muốn ID thật từ server, nhưng tạm thời giữ UI này cho mượt
        } catch (error) {
            console.error("Lỗi trả lời:", error);
            // Nếu lỗi, xóa reply tạm đi (Rollback)
            const removeReply = (list: any[]): any[] => list.map(c => ({
                ...c, replies: c.replies ? c.replies.filter((r: any) => r._id !== tempId) : []
            }));
            setComments(prev => removeReply(prev));
            alert("Lỗi khi gửi câu trả lời.");
        }
    };

    // --- CÁC HÀM XỬ LÝ CŨ (GIỮ NGUYÊN) ---
    const handleDeletePost = async () => { /* ...code cũ... */ 
        if (!window.confirm("Xóa bài viết?")) return;
        try { await deletePostApi(postId); if (onPostDeleted) onPostDeleted(); onClose(); } catch (e) {}
    };
    const handleSavePostCaption = async () => { /* ...code cũ... */ 
        try { await updatePostApi(postId, editPostCaption); setPost((prev: any) => ({...prev, caption: editPostCaption})); setIsEditingPost(false); if(onPostUpdated) onPostUpdated(); } catch (e) {}
    };
    const handleDeleteComment = async () => {
        if (!targetObject) return;
        const removeRec = (list: any[]): any[] => list.filter(c => c._id !== targetObject._id).map(c => ({ ...c, replies: c.replies ? removeRec(c.replies) : [] }));
        setComments(prev => removeRec(prev)); setOptionsModalVisible(false);
        try { await deleteCommentApi(postId, targetObject._id, accessToken); } catch (e) {}
    };
    const handleSaveEditComment = async (commentId: string) => {
        if (!editCommentText.trim()) return;
        const updateRec = (list: any[]): any[] => list.map(c => {
            if (c._id === commentId) return { ...c, content: editCommentText };
            return { ...c, replies: c.replies ? updateRec(c.replies) : [] };
        });
        setComments(prev => updateRec(prev)); setEditingCommentId(null);
        try { await updateCommentApi(postId, commentId, editCommentText, accessToken); } catch (e) {}
    };
    const toggleReplies = (id: string) => setExpandedComments(prev => { const s = new Set(prev); if(s.has(id)) s.delete(id); else s.add(id); return s; });
    const handleLikePost = async () => { /* ...code like post cũ... */ 
        if(!post || isLiking) return; setIsLiking(true);
        const wasLiked = post.isLiked;
        setPost((prev: any) => ({...prev, isLiked: !wasLiked, likes: wasLiked ? prev.likes - 1 : prev.likes + 1}));
        try { if(wasLiked) await unlikePostApi(postId, accessToken); else await likePostApi(postId, accessToken); } catch(e){} finally { setIsLiking(false); }
    };
    const handleSavePost = async () => {
        if(!post || isSaving) return; setIsSaving(true);
        const wasSaved = post.isSaved;
        setPost((prev: any) => ({...prev, isSaved: !wasSaved}));
        try { if(wasSaved) await unsavePostApi(postId, accessToken); else await savePostApi(postId, accessToken); } catch(e){} finally { setIsSaving(false); }
    };
    const handleLikeComment = async (id: string, liked: boolean, likes: number) => {
        const updateRec = (list: any[]): any[] => list.map(c => {
            if(c._id === id) return { ...c, isLiked: !liked, likes: !liked ? likes + 1 : Math.max(0, likes - 1) };
            return { ...c, replies: c.replies ? updateRec(c.replies) : [] };
        });
        setComments(prev => updateRec(prev));
        try { if(liked) await unlikeCommentApi(postId, id, accessToken); else await likeCommentApi(postId, id, accessToken); } catch(e){}
    };
    const handlePostComment = async (e: React.FormEvent) => {
        e.preventDefault(); if(!commentText.trim() || isPostingComment) return;
        const tempId = Date.now().toString();
        const newCmt = { _id: tempId, content: commentText, user: currentUser, createdAt: new Date().toISOString(), likes: 0, replies: [] };
        setComments(prev => [...prev, newCmt]); setCommentText(''); setIsPostingComment(true);
        try { await createCommentApi(postId, newCmt.content, accessToken); } catch(e){ setComments(p => p.filter(c => c._id !== tempId)); setCommentText(newCmt.content); } finally { setIsPostingComment(false); }
    };

    if (!postId) return null;
    const author = post?.userId || post?.user || {};
    const isPostOwner = (author._id || author) === currentUserId;

    return (
        <>
            <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4 md:p-10 animate-fade-in" onClick={handleBackdropClick}>
                <button className="absolute top-4 right-4 text-white z-50 hover:text-gray-300" onClick={onClose}><X size={32} /></button>

                {isLoading ? ( <div className="w-10 h-10 border-4 border-white border-t-transparent rounded-full animate-spin"></div> ) : (
                    post && (
                        <div className="bg-black border border-[#262626] w-full max-w-[1200px] h-[90vh] md:h-[85vh] flex flex-col md:flex-row rounded-r-lg overflow-hidden shadow-2xl">
                            {/* MEDIA */}
                            <div className="flex-1 bg-black flex items-center justify-center border-r border-[#262626] relative h-full">
                                {post.mediaType === 'video' || post.video ? (
                                    <video src={getFullUrl(post.video)} className="w-full h-full object-contain" controls autoPlay muted={isMuted} />
                                ) : (
                                    <img src={getFullUrl(post.image)} className="w-full h-full object-contain" />
                                )}
                            </div>

                            {/* INFO */}
                            <div className="w-full md:w-[400px] lg:w-[500px] flex flex-col h-full bg-black">
                                <div className="h-[70px] flex items-center justify-between px-4 border-b border-[#262626] flex-shrink-0">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full overflow-hidden border border-[#262626] cursor-pointer" onClick={() => handleNavigateToProfile(author._id)}>
                                            <img src={getFullUrl(author.profilePicture)} className="w-full h-full object-cover" />
                                        </div>
                                        <span className="font-semibold text-sm text-white cursor-pointer" onClick={() => handleNavigateToProfile(author._id)}>
                                            {author.username || "Unknown"}
                                        </span>
                                    </div>
                                    {isPostOwner && <MoreHorizontal size={20} className="text-white cursor-pointer hover:text-gray-400" onClick={() => { setTargetType('post'); setOptionsModalVisible(true); }}/>}
                                </div>

                                <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                                    {/* CAPTION */}
                                    {post.caption && (
                                        <div className="flex gap-3 items-start mb-6">
                                            <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 cursor-pointer" onClick={() => handleNavigateToProfile(author._id)}>
                                                <img src={getFullUrl(author.profilePicture)} className="w-full h-full object-cover" />
                                            </div>
                                            <div className="flex-1 text-sm">
                                                <span className="font-semibold mr-2 text-white cursor-pointer" onClick={() => handleNavigateToProfile(author._id)}>{author.username}</span>
                                                {isEditingPost ? (
                                                    <div className="mt-1">
                                                        <textarea className="w-full bg-[#262626] text-white p-2 rounded text-sm focus:outline-none resize-none border border-gray-600 focus:border-white" rows={3} value={editPostCaption} onChange={(e) => setEditPostCaption(e.target.value)} />
                                                        <div className="flex gap-2 mt-2 justify-end">
                                                            <button onClick={() => setIsEditingPost(false)} className="text-xs font-bold text-gray-400">Hủy</button>
                                                            <button onClick={handleSavePostCaption} className="text-xs font-bold text-[#0095F6]">Lưu</button>
                                                        </div>
                                                    </div>
                                                ) : <span className="text-white whitespace-pre-line">{post.caption}</span>}
                                                {!isEditingPost && <div className="text-xs text-gray-500 mt-2">{formatTimeAgo(post.createdAt)}</div>}
                                            </div>
                                        </div>
                                    )}

                                    {/* COMMENTS LIST */}
                                    {comments.map((cmt: any) => (
                                        <div key={cmt._id} className="mb-4">
                                            <CommentItem 
                                                data={cmt} 
                                                currentUserId={currentUserId}
                                                onNavigate={handleNavigateToProfile}
                                                onLike={handleLikeComment}
                                                onOpenOptions={(c: any) => { setTargetType('comment'); setTargetObject(c); setOptionsModalVisible(true); }}
                                                editingId={editingCommentId}
                                                editText={editCommentText}
                                                setEditText={setEditCommentText}
                                                onCancelEdit={() => setEditingCommentId(null)}
                                                onSaveEdit={handleSaveEditComment}
                                                // PROPS REPLY
                                                replyingId={replyingCommentId}
                                                replyContent={replyContent}
                                                setReplyContent={setReplyContent}
                                                onReplyClick={handleReplyClick}
                                                onCancelReply={handleCancelReply}
                                                onSubmitReply={handleSubmitReply}
                                            />
                                            
                                            {/* REPLIES */}
                                            {cmt.replies && cmt.replies.length > 0 && (
                                                <div className="pl-12">
                                                    <div className="flex items-center gap-3 mb-3 cursor-pointer group w-fit" onClick={() => toggleReplies(cmt._id)}>
                                                        <div className="w-8 border-b border-gray-600 group-hover:border-gray-400 transition-colors"></div>
                                                        <span className="text-xs font-semibold text-gray-500 group-hover:text-gray-300">
                                                            {expandedComments.has(cmt._id) ? "Ẩn câu trả lời" : `Xem ${cmt.replies.length} câu trả lời`}
                                                        </span>
                                                    </div>
                                                    {expandedComments.has(cmt._id) && (
                                                        <div className="animate-fade-in">
                                                            {cmt.replies.map((reply: any) => (
                                                                <CommentItem 
                                                                    key={reply._id} 
                                                                    data={reply} 
                                                                    isReply={true}
                                                                    currentUserId={currentUserId}
                                                                    onNavigate={handleNavigateToProfile}
                                                                    onLike={handleLikeComment}
                                                                    onOpenOptions={(c: any) => { setTargetType('comment'); setTargetObject(c); setOptionsModalVisible(true); }}
                                                                    editingId={editingCommentId}
                                                                    editText={editCommentText}
                                                                    setEditText={setEditCommentText}
                                                                    onCancelEdit={() => setEditingCommentId(null)}
                                                                    onSaveEdit={handleSaveEditComment}
                                                                    // REPLIES KO CÓ NÚT REPLY NỮA 
                                                                    onReplyClick={() => {}} // Tạm thời disable reply cấp 2
                                                                />
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                    <div ref={commentsEndRef} />
                                </div>

                                <div className="border-t border-[#262626] bg-black flex-shrink-0">
                                    <div className="p-4 pb-2">
                                        <div className="flex justify-between items-center mb-3">
                                            <div className="flex gap-4 text-white">
                                                <Heart size={26} onClick={handleLikePost} fill={post.isLiked ? "#ff3040" : "none"} className={`cursor-pointer active:scale-90 ${post.isLiked ? "text-[#ff3040]" : "hover:text-gray-400"}`} />
                                            </div>
                                            <Bookmark size={26} onClick={handleSavePost} fill={post.isSaved ? "white" : "none"} className={`cursor-pointer active:scale-90 ${post.isSaved ? "text-white" : "text-white hover:text-gray-400"}`} />
                                        </div>
                                        <div className="font-semibold text-sm mb-1 text-white">{post.likes || 0} lượt thích</div>
                                        <div className="text-[10px] text-gray-500 uppercase">{formatTimeAgo(post.createdAt)}</div>
                                    </div>
                                    <form onSubmit={handlePostComment} className="flex items-center gap-3 px-4 py-3 border-t border-[#262626]">
                                        <input type="text" placeholder="Thêm bình luận..." className="bg-transparent text-sm flex-1 outline-none text-white placeholder-gray-500" value={commentText} onChange={(e) => setCommentText(e.target.value)} />
                                        <button type="submit" disabled={!commentText.trim() || isPostingComment} className="text-[#0095F6] font-semibold text-sm hover:text-white disabled:opacity-50">{isPostingComment ? "Đăng..." : "Đăng"}</button>
                                    </form>
                                </div>
                            </div>
                        </div>
                    )
                )}
            </div>

            {optionsModalVisible && (
                <div className="fixed inset-0 bg-black/65 z-[70] flex items-center justify-center p-4 animate-fade-in" onClick={() => setOptionsModalVisible(false)}>
                    <div className="bg-[#262626] w-[300px] md:w-[400px] rounded-xl overflow-hidden shadow-2xl flex flex-col items-center" onClick={e => e.stopPropagation()}>
                        {targetType === 'post' ? (
                            <>
                                <button onClick={() => { setIsEditingPost(true); setOptionsModalVisible(false); }} className="w-full py-3.5 text-sm font-bold text-white border-b border-gray-600 hover:bg-[#1a1a1a]">Đổi tiêu đề</button>
                                <button onClick={handleDeletePost} className="w-full py-3.5 text-sm font-bold text-[#ED4956] border-b border-gray-600 hover:bg-[#1a1a1a]">Xóa bài viết</button>
                            </>
                        ) : (
                            <>
                                <button onClick={() => { setEditingCommentId(targetObject._id); setEditCommentText(targetObject.content); setOptionsModalVisible(false); }} className="w-full py-3.5 text-sm font-bold text-white border-b border-gray-600 hover:bg-[#1a1a1a]">Chỉnh sửa</button>
                                <button onClick={handleDeleteComment} className="w-full py-3.5 text-sm font-bold text-[#ED4956] border-b border-gray-600 hover:bg-[#1a1a1a]">Xóa bình luận</button>
                            </>
                        )}
                        <button onClick={() => setOptionsModalVisible(false)} className="w-full py-3.5 text-sm font-normal text-white hover:bg-[#1a1a1a]">Hủy</button>
                    </div>
                </div>
            )}
        </>
    );
}