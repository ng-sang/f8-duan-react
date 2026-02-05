
import React, { useState } from 'react';
import { registerApi, resendVerificationEmailApi } from '../../apis/auth';

interface Props {
  onSwitchToLogin: () => void;
}

export default function InstagramRegister({ onSwitchToLogin }: Props) {
  // State form
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  
  // State chuyển màn hình
  const [isSuccess, setIsSuccess] = useState(false);
  const [isResending, setIsResending] = useState(false);

  // --- XỬ LÝ ĐĂNG KÝ ---
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (password !== confirmPassword) {
        setErrorMessage("Mật khẩu xác nhận không khớp!");
        return;
    }

    setIsLoading(true);

    try {
        const response = await registerApi({
            email, username, fullName, password, confirmPassword
        });

        if (response.status === 201 || response.data.success) {
            setIsSuccess(true); // Chuyển sang màn hình xác thực
        }
    } catch (error: any) {
        console.error("Lỗi đăng ký:", error);
        const msg = error.response?.data?.message || "Đăng ký thất bại.";
        setErrorMessage(msg);
    } finally {
        setIsLoading(false);
    }
  };

  // --- XỬ LÝ GỬI LẠI EMAIL ---
  const handleResendEmail = async () => {
    if (!email) return;
    setIsResending(true);
    try {
        await resendVerificationEmailApi(email);
        alert(`Đã gửi lại link xác thực đến: ${email}`);
    } catch (error: any) {
        const msg = error.response?.data?.message || "Lỗi gửi lại email.";
        alert(msg);
    } finally {
        setIsResending(false);
    }
  };

  // --- MÀN HÌNH 1: XÁC THỰC EMAIL ---
  if (isSuccess) {
    return (
        <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 text-white">
            <div className="w-full max-w-[350px] border border-[#363636] bg-[#1c1c1c] rounded-lg p-8 flex flex-col items-center text-center">
                <h1 style={{ fontFamily: "'Grand Hotel', cursive" }} className="text-4xl mb-4">Instagram</h1>
                <h2 className="text-lg font-bold mb-2">Xác thực email</h2>
                <p className="text-sm text-gray-300 mb-6">
                    Chúng tôi đã gửi link xác thực đến <strong>{email}</strong>. Vui lòng kiểm tra hộp thư.
                </p>
                
                <button 
                    onClick={handleResendEmail}
                    disabled={isResending}
                    className="w-full bg-[#0095F6] hover:bg-[#1877F2] text-white font-bold py-2 rounded disabled:opacity-70"
                >
                    {isResending ? "Đang gửi..." : "Gửi lại email xác thực"}
                </button>

                <button onClick={onSwitchToLogin} className="mt-4 text-[#0095F6] text-sm font-semibold">
                    Quay lại đăng nhập
                </button>
            </div>
        </div>
    );
  }

  // --- MÀN HÌNH 2: FORM ĐĂNG KÝ ---
  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 text-white">
      <div className="w-full max-w-[350px] flex flex-col gap-3">
        <div className="border border-[#363636] p-8 flex flex-col items-center rounded-sm">
           <h1 style={{ fontFamily: "'Grand Hotel', cursive" }} className="text-4xl mb-4 mt-2">Instagram</h1>
           <p className="text-gray-400 font-semibold text-center mb-6 text-[15px]">Đăng ký để xem ảnh và video từ bạn bè.</p>
           
           {/* Button Facebook giả lập */}
           <button className="w-full bg-[#0095F6] hover:bg-[#1877F2] text-white font-bold py-1.5 rounded flex items-center justify-center gap-2 mb-4">
              Đăng nhập bằng Facebook
           </button>

           <div className="flex items-center w-full mb-4 gap-4">
               <div className="h-[1px] bg-[#363636] flex-1"></div>
               <span className="text-gray-400 text-xs font-semibold">HOẶC</span>
               <div className="h-[1px] bg-[#363636] flex-1"></div>
           </div>

           {errorMessage && <div className="text-red-500 text-xs text-center mb-3">{errorMessage}</div>}

           <form onSubmit={handleRegister} className="w-full flex flex-col gap-2">
              <input type="text" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="bg-[#121212] border border-[#363636] rounded px-3 py-2 text-xs text-white focus:border-gray-500 outline-none" />
              <input type="text" placeholder="Tên đầy đủ" value={fullName} onChange={e => setFullName(e.target.value)} className="bg-[#121212] border border-[#363636] rounded px-3 py-2 text-xs text-white focus:border-gray-500 outline-none" />
              <input type="text" placeholder="Tên người dùng" value={username} onChange={e => setUsername(e.target.value)} className="bg-[#121212] border border-[#363636] rounded px-3 py-2 text-xs text-white focus:border-gray-500 outline-none" />
              <input type="password" placeholder="Mật khẩu" value={password} onChange={e => setPassword(e.target.value)} className="bg-[#121212] border border-[#363636] rounded px-3 py-2 text-xs text-white focus:border-gray-500 outline-none" />
              <input type="password" placeholder="Xác nhận mật khẩu" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="bg-[#121212] border border-[#363636] rounded px-3 py-2 text-xs text-white focus:border-gray-500 outline-none" />

              <p className="text-xs text-gray-400 text-center my-2">Thông tin của bạn sẽ được bảo mật.</p>

              <button type="submit" disabled={isLoading} className="bg-[#0095F6] hover:bg-[#1877F2] text-white text-sm font-bold py-1.5 rounded disabled:opacity-70">
                  {isLoading ? "Đang xử lý..." : "Đăng ký"}
              </button>
           </form>
        </div>

        <div className="border border-[#363636] p-5 flex items-center justify-center rounded-sm text-white">
           <span className="text-sm">Bạn có tài khoản? <button onClick={onSwitchToLogin} className="text-[#0095F6] font-bold ml-1">Đăng nhập</button></span>
        </div>
      </div>
    </div>
  );
}