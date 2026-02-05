import React, { useState } from 'react';
import { resetPasswordApi } from '../../apis/auth';

interface Props {
  token: string;
  onSuccess: () => void;
}

export default function ResetPasswordPage({ token, onSuccess }: Props) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // 1. Kiểm tra Client
    if (password !== confirmPassword) {
        setError("Mật khẩu xác nhận không khớp.");
        return;
    }
    
    if (password.length < 6) {
        setError("Mật khẩu phải có ít nhất 6 ký tự.");
        return;
    }

    setIsLoading(true);

    try {
        // 2. Gọi API  confirmPassword
        console.log("Gửi dữ liệu lên Server:", { password, confirmPassword });
        
        await resetPasswordApi(token, password, confirmPassword);
        
        setIsSuccess(true);
    } catch (err: any) {
        
        console.error("Lỗi API chi tiết:", err.response?.data);

        // Lấy thông báo lỗi từ server
        const serverMsg = err.response?.data?.message;
        
       
        if (serverMsg) {
             setError(serverMsg); // Hiển thị đúng lỗi server trả về
        } else {
             setError("Đường dẫn hết hạn hoặc mật khẩu không hợp lệ.");
        }
    } finally {
        setIsLoading(false);
    }
  };

  // --- MÀN HÌNH THÀNH CÔNG ---
  if (isSuccess) {
      return (
        <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 text-white">
            <div className="w-full max-w-[350px] border border-[#363636] bg-[#1c1c1c] rounded-lg p-8 flex flex-col items-center text-center animate-in fade-in zoom-in duration-300">
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mb-4">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                </div>
                <h2 className="text-xl font-bold mb-2">Thành công!</h2>
                <p className="text-gray-400 text-sm mb-6">Mật khẩu của bạn đã được cập nhật.</p>
                <button onClick={onSuccess} className="w-full bg-[#0095F6] hover:bg-[#1877F2] text-white font-bold py-2 rounded transition-colors">
                    Đăng nhập ngay
                </button>
            </div>
        </div>
      );
  }

  // --- MÀN HÌNH FORM ---
  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 text-white">
      <div className="w-full max-w-[350px] border border-[#363636] bg-[#1c1c1c] rounded-lg p-8 flex flex-col items-center">
        
        <h2 className="text-xl font-bold mb-6">Đặt mật khẩu mới</h2>

        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-500 text-sm p-3 rounded mb-4 text-center w-full break-words">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
          <div className="flex flex-col gap-3">
             <input 
                type="password" 
                placeholder="Mật khẩu mới" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-[#121212] border border-[#363636] rounded px-3 py-3 text-sm text-white focus:border-gray-500 outline-none w-full placeholder-gray-500"
             />
             <input 
                type="password" 
                placeholder="Xác nhận mật khẩu" 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="bg-[#121212] border border-[#363636] rounded px-3 py-3 text-sm text-white focus:border-gray-500 outline-none w-full placeholder-gray-500"
             />
          </div>

          <button 
             type="submit" 
             disabled={isLoading || !password}
             className="w-full bg-[#0095F6] hover:bg-[#1877F2] text-white font-bold py-2.5 rounded transition-colors mt-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
             {isLoading ? "Đang xử lý..." : "Đặt lại mật khẩu"}
          </button>
        </form>

      </div>
    </div>
  );
}