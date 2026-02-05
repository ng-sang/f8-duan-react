import React, { useState } from 'react';
import { forgotPasswordApi } from '../../apis/auth';

interface Props {
  onBackToLogin: () => void;
}

export default function ForgotPasswordPage({ onBackToLogin }: Props) {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState(''); // Thông báo thành công
  const [error, setError] = useState('');     // Thông báo lỗi

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    setError('');
    setMessage('');

    try {
      await forgotPasswordApi(email);
      setMessage(`Chúng tôi đã gửi link reset mật khẩu đến ${email}. Vui lòng kiểm tra hộp thư.`);
    } catch (err: any) {
      console.error(err);
      const msg = err.response?.data?.message || "Không thể gửi yêu cầu. Vui lòng thử lại sau.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 text-white">
      {/* Container chính */}
      <div className="w-full max-w-[350px] border border-[#363636] bg-black rounded-lg p-8 flex flex-col items-center">
        
        {/* Tiêu đề */}
        <h2 className="text-xl font-bold mb-6">Quên mật khẩu</h2>

        {/* Thông báo thành công */}
        {message && (
          <div className="bg-green-500/10 border border-green-500 text-green-500 text-sm p-3 rounded mb-4 text-center w-full">
            {message}
          </div>
        )}

        {/* Thông báo lỗi */}
        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-500 text-sm p-3 rounded mb-4 text-center w-full">
            {error}
          </div>
        )}

        {/* Form nhập email */}
        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
          <div className="flex flex-col gap-1">
             <input 
                type="email" 
                placeholder="Email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-[#121212] border border-[#363636] rounded px-3 py-2.5 text-sm text-white focus:border-gray-500 outline-none w-full"
             />
          </div>

          <button 
             type="submit" 
             disabled={isLoading || !email}
             className="w-full bg-[#5B51D8] hover:bg-[#4a42b8] text-white font-bold py-2 rounded transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
          >
             {isLoading ? "Đang gửi..." : "Gửi email reset"}
          </button>
        </form>

        {/* Nút quay lại */}
        <button 
           onClick={onBackToLogin}
           className="mt-6 text-[#0095F6] text-sm font-semibold hover:text-white transition-colors"
        >
           Quay lại đăng nhập
        </button>

      </div>
    </div>
  );
}