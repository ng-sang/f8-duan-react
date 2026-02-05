import http from '../lib/http';

// Lấy danh sách Followers
export const getFollowersApi = (userId: string, page: number = 1, limit: number = 20) => {
  return http.get(`/api/follow/${userId}/followers?page=${page}&limit=${limit}`);
};

// Lấy danh sách Following (Của mình)
export const getFollowingApi = (userId: string, page: number = 1, limit: number = 20) => {
  return http.get(`/api/follow/${userId}/following?page=${page}&limit=${limit}`);
};

// Follow
export const followUserApi = (targetUserId: string) => {
  const accessToken = localStorage.getItem('accessToken');
  return http.post(
    `/api/follow/${targetUserId}/follow`, 
    {}, 
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
};

// --- UNFOLLOW ---
export const unfollowUserApi = (targetUserId: string) => {
  
  const accessToken = localStorage.getItem('accessToken');
  return http.delete(
    `/api/follow/${targetUserId}/follow`,
    { 
      headers: { Authorization: `Bearer ${accessToken}` } 
    }
  );
};