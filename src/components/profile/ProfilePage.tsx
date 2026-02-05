import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCurrentUserProfileApi, getUserByIdApi } from '../../apis/user';
import { getUserPostsApi } from '../../apis/post';
import { followUserApi, unfollowUserApi, getFollowingApi } from '../../apis/follow';
import { Settings, Grid, Bookmark, Clapperboard, PlayCircle, Image as ImageIcon } from 'lucide-react';

import FollowersModal from './FollowersModal';
import FollowingModal from './FollowingModal';
import EditProfileModal from './EditProfileModal';
import PostDetailModal from './PostDetailModal';

interface Props {
    onOpenChat?: (user: any) => void;
    onNavigate: (page: string) => void;
}

type TabType = 'all' | 'video' | 'saved';

const getMediaUrl = (path: string | null) => {
    if (!path) return "";
    if (path.startsWith('http')) return path;
    return `https://instagram.f8team.dev${path}`;
};

export default function ProfilePage({ onOpenChat, onNavigate }: Props) {
  const { id } = useParams(); 
  const navigate = useNavigate();

  const [myId, setMyId] = useState<string | null>(null);
  
  // Lấy ID trực tiếp để luôn đồng bộ với Search/Sidebar
  const currentId = id || localStorage.getItem('currentProfileId');

  const [userInfo, setUserInfo] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [postCount, setPostCount] = useState(0);
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [isPostsLoading, setIsPostsLoading] = useState(false);
  const [error, setError] = useState('');

  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  const [isFollowing, setIsFollowing] = useState(false); 
  const [isProcessingFollow, setIsProcessingFollow] = useState(false);

  // 1. Xác định ID của tài khoản đang đăng nhập
  useEffect(() => {
    const initMyProfile = async () => {
      const accessToken = localStorage.getItem('accessToken');
      if (!accessToken) {
        setError("Bạn chưa đăng nhập."); setIsLoading(false); return;
      }
      try {
        const myProfileRes = await getCurrentUserProfileApi(accessToken);
        const myData = myProfileRes.data.data || myProfileRes.data;
        if (myData._id) {
            setMyId(myData._id);
            // Nếu không có ID người dùng cần xem, mặc định xem chính mình
            if (!currentId) {
                localStorage.setItem('currentProfileId', myData._id);
            }
        }
      } catch (err) { setError("Lỗi tải thông tin cá nhân."); setIsLoading(false); }
    };
    initMyProfile();
  }, [currentId]);

  // 2. Tải thông tin người dùng đang được xem (currentId)
  const fetchUserInfo = useCallback(async () => {
    if (!currentId) return;
    setIsLoading(true); setError('');
    try {
        const userRes = await getUserByIdApi(currentId);
        const userData = userRes.data.data || userRes.data;
        setUserInfo(userData);

        // Kiểm tra trạng thái follow nếu xem profile người khác
        if (myId && currentId !== myId) {
             try {
                const myFollowingRes = await getFollowingApi(myId);
                const list = Array.isArray(myFollowingRes.data.data) ? myFollowingRes.data.data : (myFollowingRes.data.data?.following || []);
                const found = list.find((item: any) => (item.user?._id || item.following?._id || item._id) === currentId);
                setIsFollowing(!!found);
             } catch (e) {}
        }
    } catch (err) { setError("Không tìm thấy người dùng."); } finally { setIsLoading(false); }
  }, [currentId, myId]);

  // 3. Tải danh sách bài viết
  const fetchPosts = useCallback(async () => {
    if (!currentId) return;
    setIsPostsLoading(true);
    try {
        const accessToken = localStorage.getItem('accessToken') || '';
        const postsRes = await getUserPostsApi(currentId, activeTab, accessToken);
        const postsData = postsRes.data.data || postsRes.data;
        setPosts(postsData.posts || []);
        if (activeTab === 'all') setPostCount(postsData.total || 0);
    } catch (err) { console.error("Lỗi tải bài viết:", err); setPosts([]); } finally { setIsPostsLoading(false); }
  }, [currentId, activeTab]);

  useEffect(() => { if (currentId) { fetchUserInfo(); setActiveTab('all'); } }, [currentId, fetchUserInfo]);
  useEffect(() => { if (currentId) fetchPosts(); }, [currentId, activeTab, fetchPosts]);

  const handleUserClick = (targetId: string) => {
      if (targetId === currentId) return;
      localStorage.setItem('currentProfileId', targetId);
      onNavigate('profile'); 
      setShowFollowersModal(false); setShowFollowingModal(false);
  };

  const handleFollowHeader = async () => {
      if (!currentId) return;
      setIsProcessingFollow(true);
      try {
          if (isFollowing) {
              await unfollowUserApi(currentId);
              setIsFollowing(false);
              setUserInfo((prev: any) => ({...prev, followersCount: Math.max(0, (prev.followersCount || 0) - 1)}));
          } else {
              await followUserApi(currentId);
              setIsFollowing(true);
              setUserInfo((prev: any) => ({...prev, followersCount: (prev.followersCount || 0) + 1}));
          }
      } catch (e) { fetchUserInfo(); } finally { setIsProcessingFollow(false); }
  };

  if (isLoading && !userInfo) return <div className="flex justify-center items-center h-full min-h-[50vh] text-white"><div className="w-8 h-8 border-4 border-gray-500 border-t-white rounded-full animate-spin"></div></div>;
  if (error) return <div className="flex flex-col items-center justify-center h-full min-h-[50vh] text-white gap-4"><div className="text-red-500 text-lg">{error}</div><button onClick={() => myId && handleUserClick(myId)} className="bg-white text-black px-6 py-2 rounded font-bold">Quay lại trang của tôi</button></div>;
  if (!userInfo) return null;
  
  const isMe = myId === userInfo._id;

  return (
    <div className="max-w-[935px] mx-auto pt-8 px-5 text-white pb-10">
      
      {/* HEADER INFO */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8 mb-10 md:pl-8">
        <div className="flex-shrink-0">
          <div className="w-[77px] h-[77px] md:w-[150px] md:h-[150px] rounded-full border border-[#363636] overflow-hidden flex items-center justify-center bg-black group">
             <img src={getMediaUrl(userInfo.profilePicture)} className="w-full h-full object-cover" onError={(e) => { e.currentTarget.src = "https://i.pinimg.com/736x/c6/e5/65/c6e56503cfdd87da299f72dc416023d4.jpg"; }} />
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center md:items-start gap-5 w-full">
            <div className="flex flex-col md:flex-row items-center gap-4">
                <h2 className="text-xl font-normal">{userInfo.username}</h2>
                <div className="flex gap-2">
                    {isMe ? (
                        <>
                            <button onClick={() => setShowEditProfileModal(true)} className="bg-[#363636] hover:bg-[#262626] px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors">Chỉnh sửa trang cá nhân</button>
                            <button className="bg-[#363636] hover:bg-[#262626] px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors">Xem kho lưu trữ</button>
                            <button className="p-1.5 cursor-pointer"><Settings size={24}/></button>
                        </>
                    ) : (
                        <>
                            <button onClick={handleFollowHeader} disabled={isProcessingFollow} className={`px-6 py-1.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 ${isFollowing ? "bg-[#363636] text-white" : "bg-[#0095F6] text-white hover:bg-[#1877F2]"}`}>
                                {isProcessingFollow ? "..." : (isFollowing ? "Đang theo dõi" : "Theo dõi")}
                            </button>
                            <button onClick={() => onOpenChat?.(userInfo)} className="bg-[#363636] hover:bg-[#262626] text-white px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors">Nhắn tin</button>
                        </>
                    )}
                </div>
            </div>

            <div className="hidden md:flex gap-10 text-base">
                <div><span className="font-bold">{postCount}</span> bài viết</div>
                <div className="cursor-pointer hover:opacity-70 transition-opacity" onClick={() => setShowFollowersModal(true)}><span className="font-bold">{userInfo.followersCount || 0}</span> người theo dõi</div>
                <div className="cursor-pointer hover:opacity-70 transition-opacity" onClick={() => setShowFollowingModal(true)}>Đang theo dõi <span className="font-bold">{userInfo.followingCount || 0}</span> người dùng</div>
            </div>
            
            <div className="text-sm hidden md:block">
                <div className="font-bold">{userInfo.fullName}</div>
                <p className="whitespace-pre-line text-gray-300 mt-1">{userInfo.bio}</p>
                {userInfo.website && <a href={userInfo.website} target="_blank" rel="noreferrer" className="text-[#E0F1FF] font-semibold hover:underline block mt-1">{userInfo.website}</a>}
            </div>
        </div>
      </div>

      {/* MOBILE STATS */}
      <div className="flex md:hidden border-t border-b border-[#262626] py-3 justify-around text-center text-sm mb-4">
           <div className="flex flex-col"><span className="font-bold">{postCount}</span> bài viết</div>
           <div className="flex flex-col cursor-pointer" onClick={() => setShowFollowersModal(true)}><span className="font-bold">{userInfo.followersCount || 0}</span> người theo dõi</div>
           <div className="flex flex-col cursor-pointer" onClick={() => setShowFollowingModal(true)}><span className="font-bold">{userInfo.followingCount || 0}</span> đang theo dõi</div>
      </div>

      {/* TABS */}
      <div className="border-t border-[#262626]">
        <div className="flex justify-center gap-14 text-xs font-semibold tracking-widest text-[#8E8E8E]">
             <button onClick={() => setActiveTab('all')} className={`flex items-center gap-1 py-4 -mt-[1px] cursor-pointer transition-colors ${activeTab === 'all' ? 'border-t border-white text-white' : 'hover:text-gray-400'}`}>
                <Grid size={12} /><span>BÀI VIẾT</span>
             </button>
             <button onClick={() => setActiveTab('video')} className={`flex items-center gap-1 py-4 -mt-[1px] cursor-pointer transition-colors ${activeTab === 'video' ? 'border-t border-white text-white' : 'hover:text-gray-400'}`}>
                <Clapperboard size={12} /><span>VIDEO</span>
             </button>
             {isMe && (
                <button onClick={() => setActiveTab('saved')} className={`flex items-center gap-1 py-4 -mt-[1px] cursor-pointer transition-colors ${activeTab === 'saved' ? 'border-t border-white text-white' : 'hover:text-gray-400'}`}>
                    <Bookmark size={12} /><span>ĐÃ LƯU</span>
                </button>
             )}
        </div>
      </div>
      
      {/* POSTS GRID */}
      {isPostsLoading ? (
          <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-gray-600 border-t-white rounded-full animate-spin"></div></div>
      ) : posts.length > 0 ? (
          <div className="grid grid-cols-3 gap-1">
              {posts.map((post: any) => (
                 <div 
                    key={post._id} 
                    onClick={() => setSelectedPostId(post._id)}
                    className="aspect-square bg-[#1c1c1c] border border-[#262626] flex items-center justify-center hover:opacity-75 cursor-pointer overflow-hidden relative group"
                 >
                      {post.image ? (
                          <img src={getMediaUrl(post.image)} className="w-full h-full object-cover" alt="post" />
                      ) : post.video ? (
                          <video src={getMediaUrl(post.video)} className="w-full h-full object-cover" muted />
                      ) : (
                          <Grid size={30} className="text-[#363636]" />
                      )}

                      <div className="absolute top-2 right-2 text-white drop-shadow-md">
                          {post.video ? (
                              <PlayCircle size={22} fill="white" stroke="transparent" />
                          ) : post.image ? (
                              <ImageIcon size={22} strokeWidth={2} className="filter drop-shadow-md" />
                          ) : null}
                      </div>
                 </div>
              ))}
          </div>
      ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 border-2 border-white rounded-full flex items-center justify-center mb-4">
                  {activeTab === 'saved' ? <Bookmark size={32} /> : activeTab === 'video' ? <Clapperboard size={32} /> : <Grid size={32} />}
              </div>
              <h1 className="text-3xl font-extrabold mb-2">
                  {activeTab === 'saved' ? 'Chưa lưu bài viết nào' : activeTab === 'video' ? 'Chưa có video nào' : 'Chưa có bài viết nào'}
              </h1>
          </div>
      )}

      {showEditProfileModal && userInfo && <EditProfileModal currentUser={userInfo} onClose={() => setShowEditProfileModal(false)} onUpdate={() => fetchUserInfo()} />}
      {showFollowersModal && userInfo?._id && <FollowersModal userId={userInfo._id} onClose={() => setShowFollowersModal(false)} onUpdate={fetchUserInfo} onUserClick={handleUserClick} />}
      {showFollowingModal && userInfo?._id && <FollowingModal userId={userInfo._id} onClose={() => setShowFollowingModal(false)} onUpdate={fetchUserInfo} onUserClick={handleUserClick} />}
      
      {selectedPostId && (
          <PostDetailModal 
              postId={selectedPostId} 
              onClose={() => setSelectedPostId(null)} 
              onNavigate={onNavigate} 
              onPostDeleted={() => { fetchPosts(); fetchUserInfo(); }}
              onPostUpdated={() => { fetchPosts(); }}
          />
      )}
    </div>
  );
}