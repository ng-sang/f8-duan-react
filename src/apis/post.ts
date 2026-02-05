import http from '../lib/http';

// Helper lấy Token
const getAccessToken = () => localStorage.getItem('accessToken');

// 4.21. Create Post 
export const createPostApi = (formData: FormData) => {
    return http.post('/api/posts', formData, {
        headers: {
            Authorization: `Bearer ${getAccessToken()}`,
            'Content-Type': 'multipart/form-data', // Bắt buộc
        }
    });
};

// 4.22. Update Post 
export const updatePostApi = (postId: string, caption: string) => {
    return http.patch(`/api/posts/${postId}`, { caption }, {
        headers: { Authorization: `Bearer ${getAccessToken()}` }
    });
};

//  4.23. Delete Post 
export const deletePostApi = (postId: string) => {
    return http.delete(`/api/posts/${postId}`, {
        headers: { Authorization: `Bearer ${getAccessToken()}` }
    });
};



//  Get User Posts
export const getUserPostsApi = (userId: string, filter: string = 'all', accessToken: string) => {
  return http.get(`/api/posts/user/${userId}?filter=${filter}`, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
};

// Get Post Details
export const getPostDetailsApi = (postId: string, accessToken?: string) => {
    const headers: any = {};
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
    return http.get(`/api/posts/${postId}`, { headers });
};

// Get Post Comments
export const getPostCommentsApi = (postId: string, limit: number = 20, offset: number = 0) => {
  return http.get(`/api/posts/${postId}/comments`, {
    params: { limit, offset }
  });
};



// Like Post
export const likePostApi = (postId: string, accessToken: string) => {
    return http.post(`/api/posts/${postId}/like`, {}, {
        headers: { Authorization: `Bearer ${accessToken}` }
    });
};

// Unlike Post
export const unlikePostApi = (postId: string, accessToken: string) => {
    return http.delete(`/api/posts/${postId}/like`, {
        headers: { Authorization: `Bearer ${accessToken}` }
    });
};



//  Create Comment
export const createCommentApi = (postId: string, content: string, accessToken: string) => {
    return http.post(`/api/posts/${postId}/comments`, { content }, {
        headers: { Authorization: `Bearer ${accessToken}` }
    });
};

// Like Comment
export const likeCommentApi = (postId: string, commentId: string, accessToken: string) => {
    return http.post(`/api/posts/${postId}/comments/${commentId}/like`, {}, {
        headers: { Authorization: `Bearer ${accessToken}` }
    });
};

// Unlike Comment
export const unlikeCommentApi = (postId: string, commentId: string, accessToken: string) => {
    return http.delete(`/api/posts/${postId}/comments/${commentId}/like`, {
        headers: { Authorization: `Bearer ${accessToken}` }
    });
};

// Save Post
export const savePostApi = (postId: string, accessToken: string) => {
    return http.post(`/api/posts/${postId}/save`, {}, {
        headers: { Authorization: `Bearer ${accessToken}` }
    });
};

//  Unsave Post
export const unsavePostApi = (postId: string, accessToken: string) => {
    return http.delete(`/api/posts/${postId}/save`, {
        headers: { Authorization: `Bearer ${accessToken}` }
    });
};

// Update Comment
export const updateCommentApi = (postId: string, commentId: string, content: string, accessToken: string) => {
    return http.patch(`/api/posts/${postId}/comments/${commentId}`, { content }, {
        headers: { Authorization: `Bearer ${accessToken}` }
    });
};

//  Delete Comment
export const deleteCommentApi = (postId: string, commentId: string, accessToken: string) => {
    return http.delete(`/api/posts/${postId}/comments/${commentId}`, {
        headers: { Authorization: `Bearer ${accessToken}` }
    });
};


//  Create Reply (Tạo phản hồi cho bình luận)
export const createReplyCommentApi = (postId: string, commentId: string, content: string, accessToken: string) => {
    return http.post(`/api/posts/${postId}/comments/${commentId}/replies`, { content }, {
        headers: { Authorization: `Bearer ${accessToken}` }
    });
};

//  Get Explore Posts
export const getExplorePostsApi = (page: number = 1, limit: number = 20) => {
    return http.get(`/api/posts/explore?page=${page}&limit=${limit}`);
};



// Newsfeed
export const getNewsfeedApi = (limit: number = 20, offset: number = 0) => {
    return http.get(`/api/posts/feed?limit=${limit}&offset=${offset}`);
};

