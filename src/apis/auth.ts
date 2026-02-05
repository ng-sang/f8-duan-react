import http from '../lib/http';

// --- ĐĂNG KÝ ---
export const registerApi = (data: any) => {
  return http.post('/api/auth/register', data);
};

// --- GỬI LẠI EMAIL ---
export const resendVerificationEmailApi = (email: string) => {
  return http.post('/api/auth/resend-verification-email', { email });
};

// --- XÁC THỰC EMAIL ---
export const verifyEmailApi = (token: string) => {
  return http.post(`/api/auth/verify-email/${token}`);
};

// --- ĐĂNG NHẬP ---
export const loginApi = (data: any) => {
  return http.post('/api/auth/login', data);
};

// --- QUÊN MẬT KHẨU ---
export const forgotPasswordApi = (email: string) => {
  return http.post('/api/auth/forgot-password', { email });
};

// --- ĐĂNG XUẤT ---
export const logoutApi = (accessToken: string, refreshToken: string) => {
  return http.post(
    '/api/auth/logout', 
    { refreshToken }, 
    {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    }
  );
};

// --- LÀM MỚI TOKEN ---
export const refreshTokenApi = (refreshToken: string) => {
  return http.post('/api/auth/refresh-token', { refreshToken });
};

// --- ĐẶT LẠI MẬT KHẨU (SỬA LẠI: GỬI CẢ CONFIRM PASSWORD) ---
export const resetPasswordApi = (token: string, password: string, confirmPassword: string) => {
  return http.post(`/api/auth/reset-password/${token}`, { 
    password, 
    confirmPassword 
  });
};

// --- MỚI: ĐỔI MẬT KHẨU ---
export const changePasswordApi = (data: any) => {
  const accessToken = localStorage.getItem('accessToken');
  return http.post('/api/auth/change-password', data, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
};