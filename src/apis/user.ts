// src/apis/user.ts
import http from '../lib/http';

export const getCurrentUserProfileApi = (accessToken: string) => {
  return http.get('/api/users/profile', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
};

export const getUserByIdApi = (userId: string) => {
  return http.get(`/api/users/${userId}`);
};

// ---  GỘP CHỨC NĂNG UPLOAD ẢNH VÀ SỬA INFO ---
export const updateUserProfileApi = (formData: FormData) => {
  
  const accessToken = localStorage.getItem('accessToken');
  
  return http.patch('/api/users/profile', formData, {
    headers: { 
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'multipart/form-data', 
    },
  });
};


// 4.14. Search Users
export const searchUsersApi = (query: string, accessToken: string) => {
    return http.get(`/api/users/search`, {
        params: { q: query },
        headers: { Authorization: `Bearer ${accessToken}` }
    });
};



export const getFollowingApi = (userId: string) => {
    return http.get(`/api/users/${userId}/following`);
};

// ---4.41. Get Search History ---
export const getSearchHistoryApi = (accessToken: string, limit: number = 20) => {
    return http.get(`/api/search-history`, {
        params: { limit },
        headers: { Authorization: `Bearer ${accessToken}` }
    });
};

// Suggested Users
export const getSuggestedUsersApi = (limit: number = 10) => {
    const token = localStorage.getItem('accessToken');
    return http.get(`/api/users/suggested`, {
        params: { limit },
        headers: {
            Authorization: `Bearer ${token}` 
        }
    });
};