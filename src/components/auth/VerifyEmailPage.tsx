import React, { useEffect, useState, useRef } from 'react'; // Import thêm useRef
import { verifyEmailApi } from '../../apis/auth';

interface Props {
  token: string;
  onVerifySuccess: () => void;
}

export default function VerifyEmailPage({ token, onVerifySuccess }: Props) {
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [message, setMessage] = useState('Đang xác thực email của bạn...');
  
  // Dùng useRef để đảm bảo chỉ gọi API đúng 1 lần
  const hasCalledApi = useRef(false);

  useEffect(() => {
    if (!token) {
        setStatus('error');
        setMessage("Không tìm thấy mã xác thực.");
        return;
    }

    // Chặn Strict Mode gọi kép
    if (hasCalledApi.current) return;
    hasCalledApi.current = true;

    const verify = async () => {
      try {
        await verifyEmailApi(token);
        // Thành công
        setStatus('success');
        setMessage('Xác thực thành công! Bạn có thể đăng nhập ngay bây giờ.');
      } catch (error: any) {
        console.error("Lỗi xác thực:", error);
        
        
        const errorMsg = error.response?.data?.message || "Link xác thực không hợp lệ hoặc đã hết hạn.";
        setStatus('error');
        setMessage(errorMsg);
      }
    };

    verify();
  }, [token]);

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 text-white">
      <div className="w-full max-w-[400px] border border-[#363636] bg-[#1c1c1c] rounded-lg p-8 flex flex-col items-center text-center">
        
        <h1 style={{ fontFamily: "'Grand Hotel', cursive" }} className="text-4xl mb-6">Instagram</h1>

        {/* LOADING */}
        {status === 'verifying' && (
           <div className="flex flex-col items-center gap-4">
              <div className="w-10 h-10 border-4 border-[#0095F6] border-t-transparent rounded-full animate-spin"></div>
              <p className="text-gray-300 text-sm">{message}</p>
           </div>
        )}

        {/* SUCCESS */}
        {status === 'success' && (
            <div className="flex flex-col items-center gap-4 animate-in fade-in zoom-in duration-300">
               <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center">
                  {/* Icon Check V */}
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
               </div>
               <h2 className="text-xl font-bold">Thành công!</h2>
               <p className="text-gray-300 text-sm mb-4">{message}</p>
               
               <button 
                  onClick={onVerifySuccess}
                  className="w-full bg-[#0095F6] hover:bg-[#1877F2] text-white font-bold py-2 px-6 rounded transition-colors"
               >
                  Đăng nhập ngay
               </button>
            </div>
        )}

        {/* ERROR */}
        {status === 'error' && (
            <div className="flex flex-col items-center gap-4 animate-in fade-in zoom-in duration-300">
               <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center">
                  {/* Icon X */}
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg>
               </div>
               <h2 className="text-xl font-bold text-red-500">Xác thực thất bại</h2>
               <p className="text-gray-300 text-sm mb-4">{message}</p>
               
               <div className="flex flex-col gap-2 w-full">
                   <button onClick={onVerifySuccess} className="text-[#0095F6] font-semibold text-sm hover:text-white">
                      Quay lại trang chủ
                   </button>
                   {/* Nếu nghi ngờ đã thành công rồi thì thử đăng nhập */}
                   <p className="text-xs text-gray-500 mt-2">
                       (Nếu bạn vừa tải lại trang, có thể tài khoản đã được kích hoạt rồi. Hãy thử đăng nhập.)
                   </p>
               </div>
            </div>
        )}

      </div>
    </div>
  );
}