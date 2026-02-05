import React, { useState, useRef, useEffect } from 'react';
import { updateUserProfileApi } from '../../apis/user';
import { changePasswordApi } from '../../apis/auth'; 
import { X, User as UserIcon, Lock, ShieldCheck } from 'lucide-react';

interface Props {
  currentUser: any;
  onClose: () => void;
  onUpdate: () => void;
}

type TabType = 'edit_profile' | 'change_password';

export default function EditProfileModal({ currentUser, onClose, onUpdate }: Props) {
  const [activeTab, setActiveTab] = useState<TabType>('edit_profile');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  // --- STATE CHO EDIT PROFILE ---
  const [profileData, setProfileData] = useState({
    fullName: '',
    bio: '',
    website: '',
    gender: 'other',
  });
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- STATE CHO CHANGE PASSWORD ---
  const [passData, setPassData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Load dữ liệu khi mở modal
  useEffect(() => {
    if (currentUser) {
      setProfileData({
        fullName: currentUser.fullName || '',
        bio: currentUser.bio || '',
        website: currentUser.website || '',
        gender: ['male', 'female', 'other'].includes(currentUser.gender) ? currentUser.gender : 'other',
      });
      setAvatarPreview(currentUser.profilePicture 
        ? (currentUser.profilePicture.startsWith('http') ? currentUser.profilePicture : `https://instagram.f8team.dev${currentUser.profilePicture}`) 
        : null
      );
    }
  }, [currentUser]);

  // --- HÀM XỬ LÝ CHUNG ---
  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const handlePassChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassData({ ...passData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  // --- SUBMIT: EDIT PROFILE ---
  const handleSubmitProfile = async () => {
    setIsLoading(true);
    setMessage(null);
    try {
      const formData = new FormData();
      formData.append('fullName', profileData.fullName);
      formData.append('bio', profileData.bio);
      formData.append('website', profileData.website);
      formData.append('gender', profileData.gender);
      if (selectedFile) formData.append('profilePicture', selectedFile);

      await updateUserProfileApi(formData);
      onUpdate();
      setMessage({ type: 'success', text: 'Đã lưu thông tin.' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Lỗi cập nhật hồ sơ.' });
    } finally {
      setIsLoading(false);
    }
  };

 // --- SUBMIT: CHANGE PASSWORD ---
  const handleSubmitPassword = async () => {
    setMessage(null);
    
    // 1. Validate phía Client trước
    if (!passData.currentPassword || !passData.newPassword || !passData.confirmPassword) {
        setMessage({ type: 'error', text: 'Vui lòng điền đầy đủ thông tin.' });
        return;
    }

    if (passData.newPassword.length < 6) {
        setMessage({ type: 'error', text: 'Mật khẩu mới phải có ít nhất 6 ký tự.' });
        return;
    }

    if (passData.newPassword !== passData.confirmPassword) {
        setMessage({ type: 'error', text: 'Mật khẩu xác nhận không khớp.' });
        return;
    }

    setIsLoading(true);
    try {
        // 2. Gửi đầy đủ 3 trường lên Server
        await changePasswordApi({
            currentPassword: passData.currentPassword,
            newPassword: passData.newPassword,
            confirmPassword: passData.confirmPassword // <--- THÊM DÒNG NÀY
        });

        setMessage({ type: 'success', text: 'Đổi mật khẩu thành công.' });
        
        // Reset form
        setPassData({ currentPassword: '', newPassword: '', confirmPassword: '' });

    } catch (error: any) {
        console.error("Lỗi đổi mật khẩu:", error);
        
        // Lấy thông báo lỗi chi tiết từ Server (nếu có)
        // Backend thường trả về: error.response.data.message (có thể là string hoặc array)
        let errText = 'Mật khẩu cũ không đúng hoặc có lỗi.';
        if (error.response?.data?.message) {
            const msg = error.response.data.message;
            errText = Array.isArray(msg) ? msg[0] : msg; // Nếu là mảng lỗi, lấy cái đầu tiên
        }
        
        setMessage({ type: 'error', text: errText });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-[60] flex items-center justify-center p-4" onClick={onClose}>
      <div 
        className="bg-[#262626] w-full max-w-[800px] h-[80vh] md:h-[600px] rounded-xl overflow-hidden shadow-2xl border border-[#363636] flex flex-col md:flex-row"
        onClick={(e) => e.stopPropagation()} 
      >
        
        {/* --- SIDEBAR MENU (TRÁI) --- */}
        <div className="md:w-[250px] border-b md:border-b-0 md:border-r border-[#363636] flex flex-row md:flex-col overflow-x-auto md:overflow-visible">
            <div className="p-4 md:p-5 font-bold text-lg border-b border-[#363636] hidden md:block">Cài đặt</div>
            
            <button 
                onClick={() => { setActiveTab('edit_profile'); setMessage(null); }}
                className={`p-4 text-sm font-semibold text-left hover:bg-[#1a1a1a] hover:border-l-2 hover:border-[#dbdbdb] transition-all whitespace-nowrap ${activeTab === 'edit_profile' ? 'bg-[#1a1a1a] md:border-l-2 border-[#fff] text-white' : 'text-gray-400'}`}
            >
                Chỉnh sửa trang cá nhân
            </button>
            
            <button 
                onClick={() => { setActiveTab('change_password'); setMessage(null); }}
                className={`p-4 text-sm font-semibold text-left hover:bg-[#1a1a1a] hover:border-l-2 hover:border-[#dbdbdb] transition-all whitespace-nowrap ${activeTab === 'change_password' ? 'bg-[#1a1a1a] md:border-l-2 border-[#fff] text-white' : 'text-gray-400'}`}
            >
                Đổi mật khẩu
            </button>
        </div>

        {/* --- CONTENT AREA (PHẢI) --- */}
        <div className="flex-1 flex flex-col h-full overflow-hidden">
            
            {/* Header Mobile Only */}
            <div className="flex items-center justify-between p-4 border-b border-[#363636] md:hidden">
                <h3 className="font-bold">{activeTab === 'edit_profile' ? 'Chỉnh sửa' : 'Đổi mật khẩu'}</h3>
                <button onClick={onClose}><X size={24} /></button>
            </div>
            
            {/* Header Desktop */}
            <div className="hidden md:flex justify-end p-2">
                 <button onClick={onClose} className="p-2 hover:text-gray-300"><X size={24} /></button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
                
                {/* HIỂN THỊ THÔNG BÁO LỖI/THÀNH CÔNG */}
                {message && (
                    <div className={`mb-4 p-3 rounded-lg text-sm font-semibold ${message.type === 'success' ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'}`}>
                        {message.text}
                    </div>
                )}

                {/* --- TAB 1: EDIT PROFILE --- */}
                {activeTab === 'edit_profile' && (
                    <div className="flex flex-col gap-6 max-w-[400px] mx-auto md:mx-0 w-full">
                        {/* Avatar */}
                        <div className="flex items-center gap-4 bg-[#1a1a1a] p-3 rounded-xl mb-2">
                            <div className="w-12 h-12 rounded-full overflow-hidden bg-black border border-[#363636]">
                                {avatarPreview ? (
                                    <img src={avatarPreview} className="w-full h-full object-cover" alt="preview" />
                                ) : <UserIcon className="p-2 text-gray-500 w-full h-full"/>}
                            </div>
                            <div className="flex-1">
                                <div className="font-bold text-sm">{currentUser?.username}</div>
                                <button onClick={() => fileInputRef.current?.click()} className="text-[#0095F6] text-sm font-semibold hover:text-white transition-colors">Đổi ảnh đại diện</button>
                                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                            </div>
                        </div>

                        {/* Form Fields */}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold mb-1">Họ tên</label>
                                <input type="text" name="fullName" value={profileData.fullName} onChange={handleProfileChange} className="w-full bg-[#121212] border border-[#363636] rounded p-2 focus:border-white outline-none" placeholder="Họ tên" />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold mb-1">Tiểu sử</label>
                                <textarea name="bio" value={profileData.bio} onChange={handleProfileChange} rows={3} className="w-full bg-[#121212] border border-[#363636] rounded p-2 focus:border-white outline-none resize-none" placeholder="Tiểu sử" />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold mb-1">Trang web</label>
                                <input type="text" name="website" value={profileData.website} onChange={handleProfileChange} className="w-full bg-[#121212] border border-[#363636] rounded p-2 focus:border-white outline-none" placeholder="Website" />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold mb-1">Giới tính</label>
                                <select name="gender" value={profileData.gender} onChange={handleProfileChange} className="w-full bg-[#121212] border border-[#363636] rounded p-2 focus:border-white outline-none">
                                    <option value="male">Nam</option>
                                    <option value="female">Nữ</option>
                                    <option value="other">Khác</option>
                                </select>
                            </div>
                        </div>

                        <div className="pt-2">
                             <button onClick={handleSubmitProfile} disabled={isLoading} className="bg-[#0095F6] hover:bg-[#1877F2] text-white px-5 py-2 rounded-lg font-semibold text-sm disabled:opacity-50">
                                {isLoading ? "Đang lưu..." : "Gửi"}
                             </button>
                        </div>
                    </div>
                )}

                {/* --- TAB 2: CHANGE PASSWORD --- */}
                {activeTab === 'change_password' && (
                    <div className="flex flex-col gap-6 max-w-[400px] mx-auto md:mx-0 w-full">
                        <div className="flex items-center gap-4 mb-2">
                             <div className="w-12 h-12 rounded-full overflow-hidden border border-[#363636] flex items-center justify-center">
                                {avatarPreview ? <img src={avatarPreview} className="w-full h-full object-cover"/> : <UserIcon className="text-gray-500"/>}
                             </div>
                             <div className="text-xl font-normal">{currentUser?.username}</div>
                        </div>

                        <div className="space-y-5">
                            <div>
                                <label className="block text-sm font-semibold mb-2">Mật khẩu cũ</label>
                                <div className="relative">
                                    <input 
                                        type="password" 
                                        name="currentPassword" 
                                        value={passData.currentPassword} 
                                        onChange={handlePassChange} 
                                        className="w-full bg-[#121212] border border-[#363636] rounded p-3 focus:border-white outline-none" 
                                    />
                                    <Lock size={16} className="absolute right-3 top-3.5 text-gray-500"/>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold mb-2">Mật khẩu mới</label>
                                <div className="relative">
                                    <input 
                                        type="password" 
                                        name="newPassword" 
                                        value={passData.newPassword} 
                                        onChange={handlePassChange} 
                                        className="w-full bg-[#121212] border border-[#363636] rounded p-3 focus:border-white outline-none" 
                                    />
                                    <ShieldCheck size={16} className="absolute right-3 top-3.5 text-gray-500"/>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold mb-2">Xác nhận mật khẩu mới</label>
                                <div className="relative">
                                    <input 
                                        type="password" 
                                        name="confirmPassword" 
                                        value={passData.confirmPassword} 
                                        onChange={handlePassChange} 
                                        className="w-full bg-[#121212] border border-[#363636] rounded p-3 focus:border-white outline-none" 
                                    />
                                    <ShieldCheck size={16} className="absolute right-3 top-3.5 text-gray-500"/>
                                </div>
                            </div>
                        </div>

                        <div className="pt-2">
                             <button onClick={handleSubmitPassword} disabled={isLoading} className="bg-[#0095F6] hover:bg-[#1877F2] text-white px-5 py-2 rounded-lg font-semibold text-sm disabled:opacity-50">
                                {isLoading ? "Đang xử lý..." : "Đổi mật khẩu"}
                             </button>
                        </div>
                        
                        
                    </div>
                )}

            </div>
        </div>

      </div>
    </div>
  );
}