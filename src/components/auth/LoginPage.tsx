import React, { useState } from 'react';
import { loginApi } from '../../apis/auth';

interface Props {
  onLoginSuccess: () => void;
  onSwitchToRegister: () => void;
  onForgotPassword: () => void;
}

export default function LoginPage({ onLoginSuccess, onSwitchToRegister, onForgotPassword }: Props) {
  const [identifier, setIdentifier] = useState(''); 
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
      e.preventDefault();
      setError('');
      setIsLoading(true);

      try {
          const response = await loginApi({ 
              email: identifier, 
              password: password 
          });

          console.log("Full Login Response:", response.data);

          if (response.data) {
              // 1. Lấy dữ liệu từ Server
              const payload = response.data.data || response.data; // payload chứa { user, tokens }
              
              // 2.Lấy token từ trong object 'tokens'
              const tokens = payload.tokens || {}; 
              const accessToken = tokens.accessToken || payload.accessToken;
              const refreshToken = tokens.refreshToken || tokens.refresh_token || payload.refreshToken;
              
              const user = payload.user;

              console.log("Check Token:", { accessToken, refreshToken }); 

              // 3. Lưu vào LocalStorage
              if (accessToken) localStorage.setItem('accessToken', accessToken);
              
              if (refreshToken) {
                  localStorage.setItem('refreshToken', refreshToken);
              } else {
                  console.warn("Vẫn chưa tìm thấy refreshToken! Hãy kiểm tra lại Backend.");
              }

              if (user) localStorage.setItem('user', JSON.stringify(user));

              // 4. Chuyển trang
              onLoginSuccess();
          }
      } catch (err: any) {
          console.error("Lỗi đăng nhập:", err);
          const msg = err.response?.data?.message || "Tài khoản hoặc mật khẩu không đúng.";
          setError(msg);
      } finally {
          setIsLoading(false);
      }
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4">
      <div className="flex items-center justify-center w-full max-w-[935px] gap-8">
        
        {/* Ảnh điện thoại */}
        <div className="hidden md:block w-[380px] h-[581px] bg-no-repeat bg-cover relative"
            style={{ backgroundImage: "url('https://static.cdninstagram.com/images/instagram/xig/homepage/phones/home-phones.png?__makehaste_cache_breaker=HOgRclNOskB')" }}>
            <div className="absolute top-[27px] right-[18px]">
               <img src="https://static.cdninstagram.com/images/instagram/xig/homepage/screenshots/screenshot1.png?__makehaste_cache_breaker=HOgRclNOskB" alt="screen" />
            </div>
        </div>

        {/* Form Login */}
        <div className="flex flex-col w-[350px] gap-3">
          <div className="border border-[#363636] p-10 flex flex-col items-center rounded-sm">
             <h1 style={{ fontFamily: "'Grand Hotel', cursive" }} className="text-4xl mb-8 mt-2 text-white">Instagram</h1>
             
             {error && <div className="text-red-500 text-xs mb-4 w-full text-center">{error}</div>}

             <form onSubmit={handleLogin} className="w-full flex flex-col gap-2">
                <input 
                    type="text" 
                    placeholder="Số điện thoại, tên người dùng hoặc email" 
                    value={identifier} 
                    onChange={e => setIdentifier(e.target.value)} 
                    className="bg-[#121212] border border-[#363636] rounded px-3 py-2 text-xs text-white focus:border-gray-500 outline-none" 
                />
                <input 
                    type="password" 
                    placeholder="Mật khẩu" 
                    value={password} 
                    onChange={e => setPassword(e.target.value)} 
                    className="bg-[#121212] border border-[#363636] rounded px-3 py-2 text-xs text-white focus:border-gray-500 outline-none" 
                />
                
                <button 
                    type="submit" 
                    disabled={isLoading || !identifier || !password}
                    className="mt-2 bg-[#0095F6] hover:bg-[#1877F2] text-white text-sm font-bold py-1.5 rounded disabled:opacity-70 disabled:cursor-not-allowed transition-colors"
                >
                    {isLoading ? "Đang đăng nhập..." : "Đăng nhập"}
                </button>
             </form>

             <div className="flex items-center w-full my-5 gap-4">
                 <div className="h-[1px] bg-[#363636] flex-1"></div>
                 <span className="text-gray-400 text-xs font-semibold">HOẶC</span>
                 <div className="h-[1px] bg-[#363636] flex-1"></div>
             </div>
             
             <button className="text-[#385185] hover:text-white font-bold text-sm mb-4 transition-colors">
                Đăng nhập bằng Facebook
             </button>
             
             <button 
                onClick={onForgotPassword}
                className="text-xs text-white/80 hover:text-white mt-2"
             >
                Quên mật khẩu?
             </button>
          </div>

          <div className="border border-[#363636] p-5 flex items-center justify-center rounded-sm text-white">
             <span className="text-sm">Bạn chưa có tài khoản? <button onClick={onSwitchToRegister} className="text-[#0095F6] font-bold ml-1">Đăng ký</button></span>
          </div>
        </div>
      </div>
    </div>
  );
}