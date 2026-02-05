import http from '../lib/http';

// Hàm helper để lấy Header chứa Token
const getAuthHeaders = () => {
  const accessToken = localStorage.getItem('accessToken');
  return { Authorization: `Bearer ${accessToken}` };
};

// 4.44. Lấy danh sách hội thoại
export const getConversationsApi = (page: number = 1, limit: number = 20) => {
  return http.get(`/api/messages/conversations?page=${page}&limit=${limit}`, {
    headers: getAuthHeaders(), // <--- Đã thêm Authorization
  });
};

// 4.45. Tạo hoặc lấy hội thoại với 1 user
export const createConversationApi = (userId: string) => {
  return http.post('/api/messages/conversations', { userId }, {
    headers: getAuthHeaders(),
  });
};

// 4.46. Lấy tin nhắn trong hội thoại
export const getMessagesApi = (conversationId: string, page: number = 1, limit: number = 50) => {
  return http.get(`/api/messages/conversations/${conversationId}/messages?page=${page}&limit=${limit}`, {
    headers: getAuthHeaders(),
  });
};

// 4.47. Gửi tin nhắn văn bản
export const sendTextMessageApi = (conversationId: string, recipientId: string, content: string) => {
  return http.post('/api/messages/messages', {
    conversationId,
    recipientId,
    messageType: 'text',
    content
  }, {
    headers: getAuthHeaders(),
  });
};

// 4.48. Gửi tin nhắn ảnh
export const sendImageMessageApi = (conversationId: string, recipientId: string, file: File) => {
  const formData = new FormData();
  formData.append('conversationId', conversationId);
  formData.append('recipientId', recipientId);
  formData.append('messageType', 'image');
  formData.append('image', file);

  // Với FormData, ta cần gộp cả Auth Header và Content-Type
  const headers = { 
      ...getAuthHeaders(),
      'Content-Type': 'multipart/form-data' 
  };

  return http.post('/api/messages/messages', formData, { headers });
};

// 4.49. Đánh dấu đã đọc
export const markAsReadApi = (messageId: string) => {
  return http.put(`/api/messages/messages/${messageId}/read`, {}, {
    headers: getAuthHeaders(),
  });
};

// 4.50. Lấy số tin chưa đọc
export const getUnreadCountApi = () => {
  return http.get('/api/messages/unread-count', {
    headers: getAuthHeaders(),
  });
};

// 6. Đánh dấu tin nhắn là đã đọc 
export const markMessageAsReadApi = (messageId: string) => {
  
  return http.put(`/api/messages/messages/${messageId}/read`, {}, {
    headers: getAuthHeaders(),
  });
};