import React, { useEffect, useState } from 'react';
import { getFollowingApi, followUserApi, unfollowUserApi } from '../../apis/follow';
import { X, User as UserIcon } from 'lucide-react';

interface Props {
  userId: string;
  onClose: () => void;
  onUpdate?: () => void;
  onUserClick?: (userId: string) => void;
}

export default function FollowingModal({ userId, onClose, onUpdate, onUserClick }: Props) {
  const [followingList, setFollowingList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [myFollowingIds, setMyFollowingIds] = useState<string[]>([]);
  const [processingIds, setProcessingIds] = useState<string[]>([]);

  useEffect(() => {
   
    const fetchData = async () => {
        setIsLoading(true);
        try {
            const storedUser = localStorage.getItem('user');
            const myId = storedUser ? JSON.parse(storedUser)._id : null;
            const promiseList = [getFollowingApi(userId)];
            if (myId && myId !== userId) promiseList.push(getFollowingApi(myId));

            const [listRes, myListRes] = await Promise.all(promiseList);
            const data = listRes.data.data || listRes.data;
            setFollowingList(Array.isArray(data) ? data : data.following || []);

            let currentFollowingIds: string[] = [];
            if (myId === userId) {
                currentFollowingIds = (Array.isArray(data) ? data : data.following || []).map((item: any) => (item.user || item.following || item)._id);
            } else if (myListRes) {
                const myData = myListRes.data.data || myListRes.data;
                const myList = Array.isArray(myData) ? myData : myData.following || [];
                currentFollowingIds = myList.map((item: any) => (item.user || item.following || item)._id);
            }
            setMyFollowingIds(currentFollowingIds);
        } catch(e) { console.error(e) } finally { setIsLoading(false) }
    };
    fetchData();
  }, [userId]);

  const handleToggleFollow = async (targetId: string, e: React.MouseEvent) => {
      e.stopPropagation();
      e.preventDefault(); // Ngăn reload
      
      if (processingIds.includes(targetId)) return;
      setProcessingIds(prev => [...prev, targetId]);
      
      const isFollowing = myFollowingIds.includes(targetId);

      // OPTIMISTIC UPDATE
      if (isFollowing) {
          setMyFollowingIds(prev => prev.filter(id => id !== targetId));
      } else {
          setMyFollowingIds(prev => [...prev, targetId]);
      }

      try {
          if (isFollowing) await unfollowUserApi(targetId);
          else await followUserApi(targetId);
          
          if (onUpdate) onUpdate(); // Update ngầm
      } catch (error) {
          console.error("Lỗi:", error);
           // Rollback
          if (isFollowing) setMyFollowingIds(prev => [...prev, targetId]);
          else setMyFollowingIds(prev => prev.filter(id => id !== targetId));
      } finally {
          setProcessingIds(prev => prev.filter(id => id !== targetId));
      }
  };

  
  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-[#262626] w-full max-w-[400px] rounded-xl overflow-hidden flex flex-col max-h-[400px]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-3 border-b border-[#363636]">
            <div className="w-8"></div>
            <h3 className="text-white font-bold text-base">Đang theo dõi</h3>
            <button onClick={onClose} className="text-white hover:text-gray-300"><X size={24} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
            {isLoading ? <div className="flex justify-center p-4">Loading...</div> : followingList.length > 0 ? followingList.map((item: any) => {
                const user = item.user || item.following || item; 
                const isFollowing = myFollowingIds.includes(user._id);
                const isProcessing = processingIds.includes(user._id);
                const storedUser = localStorage.getItem('user');
                const myId = storedUser ? JSON.parse(storedUser)._id : "";
                const isMe = user._id === myId;
                console.log(user);
                
                return (
                    <div key={user._id} className="flex items-center justify-between px-2 py-2 hover:bg-[#363636]/30 rounded-lg cursor-pointer" 
                         onClick={() => onUserClick && onUserClick(user._id)}>
                        <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-full bg-gray-700 overflow-hidden flex items-center justify-center border border-[#363636]">
                                          <img 
    src={user.profilePicture 
        // Nếu có ảnh -> Kiểm tra xem có http chưa, nếu chưa thì nối domain vào
        ? (user.profilePicture.startsWith('http') ? user.profilePicture : `https://instagram.f8team.dev${user.profilePicture}`)
        // Nếu null -> Dùng ảnh mặc định
        : "https://picsum.photos/200"
    } 
    alt={user.username}
    className="w-full h-full object-cover"
    // Nếu ảnh bị lỗi (404) -> Tự động chuyển về ảnh mặc định
    onError={(e) => {
        e.currentTarget.src = "https://i.pinimg.com/736x/c6/e5/65/c6e56503cfdd87da299f72dc416023d4.jpg";
    }}
/>
                            </div>
                            <div className="flex flex-col"><span className="text-white text-sm font-semibold">{user.username}</span><span className="text-gray-400 text-xs">{user.fullName}</span></div>
                        </div>
                        {!isMe && (
                            <button 
                                onClick={(e) => handleToggleFollow(user._id, e)}
                                disabled={isProcessing}
                                className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors ${isFollowing ? "bg-[#363636] text-white" : "bg-[#0095F6] text-white"}`}
                            >
                                {isProcessing ? "..." : (isFollowing ? "Đang theo dõi" : "Theo dõi")}
                            </button>
                        )}
                    </div>
                )
            }) : <div className="text-center text-gray-400 py-4">Chưa theo dõi ai.</div>}
        </div>
      </div>
    </div>
  );
}