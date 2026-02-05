import React, { useRef, useState, useEffect } from 'react';
import { X, ArrowLeft } from 'lucide-react';
import { createPostApi } from '../../apis/post'; 

interface Props {
    onClose: () => void;
    onSuccess?: () => void;
}

export default function CreatePostModal({ onClose, onSuccess }: Props) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [caption, setCaption] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Dọn dẹp bộ nhớ ảnh preview khi tắt modal
    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    const handleSelectComputer = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handlePost = async () => {
        if (!selectedFile) return;
        setIsLoading(true);
        try {
            const formData = new FormData();
            
            // Đóng gói dữ liệu gửi lên Server
            formData.append('file', selectedFile); 
            if (caption.trim()) {
                formData.append('caption', caption);
            }

            // Gọi API
            await createPostApi(formData);
            
            // Xử lý thành công
            if (onSuccess) onSuccess();
            
            alert("Đăng bài thành công!");
            onClose(); 
            
            // Tự động tải lại trang để hiện bài viết mới
            window.location.reload(); 

        } catch (error) {
            console.error("Lỗi đăng bài:", error);
            alert("Có lỗi xảy ra, vui lòng thử lại.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleCancel = () => {
        setSelectedFile(null);
        setPreviewUrl(null);
        setCaption('');
    };

    const isVideo = selectedFile?.type.startsWith('video/');

    return (
        <div className="fixed inset-0 bg-black/65 z-[60] flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
            <button className="absolute top-4 right-4 text-white hover:text-gray-300" onClick={onClose}>
                <X size={28} />
            </button>

            <div 
                className={`bg-[#262626] w-full max-w-[500px] ${selectedFile ? 'h-[600px]' : 'aspect-square md:aspect-[4/3]'} rounded-xl flex flex-col overflow-hidden border border-[#363636] shadow-2xl transition-all duration-300`}
                onClick={(e) => e.stopPropagation()}
            >
                {/* HEADER */}
                <div className="h-[44px] border-b border-[#363636] flex items-center justify-between px-4 bg-[#262626] z-10">
                    {selectedFile ? <ArrowLeft className="cursor-pointer text-white" onClick={handleCancel} /> : <div></div>}
                    <span className="font-semibold text-white text-[16px]">Tạo bài viết mới</span>
                    <div className="w-6"></div> 
                </div>

                {/* BODY */}
                <div className="flex-1 flex flex-col relative bg-black">
                    {!selectedFile ? (
                        // CHƯA CHỌN FILE
                        <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8">
                             <div className="mb-2">
                                <svg aria-label="Icon media" color="currentColor" fill="currentColor" height="77" role="img" viewBox="0 0 97.6 77.3" width="96">
                                    <path d="M16.3 24h.3c2.8-.2 4.9-2.6 4.8-5.4-.2-2.8-2.6-4.9-5.4-4.8s-4.9 2.6-4.8 5.4c.1 2.7 2.4 4.8 5.1 4.8zm-2.4-7.2c.5-.6 1.3-1 2.1-1h.2c1.7 0 3.1 1.4 3.1 3.1 0 1.7-1.4 3.1-3.1 3.1-1.7 0-3.1-1.4-3.1-3.1 0-.8.3-1.5.8-2.1z" fill="currentColor"></path>
                                    <path d="M84.7 18.4 58 16.9l-.2-3c-.3-5.7-5.2-10.1-11-9.8L12.9 6c-5.7.3-10.1 5.3-9.8 11L5 51v.8c.7 5.2 5.1 9.1 10.3 9.1h.6l21.7-1.2v.6c-.3 5.7 4 10.7 9.8 11l34 2h.6c5.5 0 10.1-4.3 10.4-9.8l2-34c.4-5.8-4-10.7-9.7-11.1zM7.2 19.2c-.2-4.1 3-7.5 7.1-7.8l33.9-1.9c4.1-.2 7.5 3 7.8 7.1l2.8 47.5c.2 4.1-3 7.5-7.1 7.8l-33.9 1.9c-4.1.2-7.5-3-7.8-7.1l-2.8-47.5zM58 79.6l2.9-51.5c.2-4.1 3.7-7.2 7.8-7l34 1.9c4.1.2 7.3 3.7 7.1 7.8l-2.9 51.5c-.2 4.1-3 7.2-7.8 7l-34-1.9c-4.1-.2-7.2-3.7-7.1-7.8z" fillRule="evenodd" fill="currentColor"></path>
                                </svg>
                            </div>
                            <div className="text-xl font-light text-white">Tải ảnh và video vào đây</div>
                            <button onClick={handleSelectComputer} className="mt-4 bg-[#0095F6] hover:bg-[#1877F2] text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors">
                                Chọn từ máy tính
                            </button>
                        </div>
                    ) : (
                        // PREVIEW VÀ VIẾT CAPTION
                        <div className="flex flex-col h-full">
                            <div className="flex-1 bg-black flex items-center justify-center overflow-hidden relative">
                                {previewUrl && (
                                    isVideo ? (
                                        <video src={previewUrl} controls className="max-h-full max-w-full object-contain" />
                                    ) : (
                                        <img src={previewUrl} alt="preview" className="max-h-full max-w-full object-contain" />
                                    )
                                )}
                            </div>
                            <div className="h-[60px] bg-[#262626] border-t border-[#363636] flex items-center px-4 justify-between gap-4 flex-shrink-0">
                                <input 
                                    type="text" 
                                    placeholder="Viết chú thích..." 
                                    className="bg-transparent text-white placeholder-gray-400 focus:outline-none flex-1 text-sm"
                                    value={caption}
                                    onChange={(e) => setCaption(e.target.value)}
                                    autoFocus
                                />
                                <div className="flex items-center gap-4 text-sm font-semibold">
                                    <button onClick={handleCancel} className="text-gray-400 hover:text-white transition-colors">Hủy</button>
                                    <button 
                                        onClick={handlePost} 
                                        disabled={isLoading} 
                                        className={`text-[#0095F6] hover:text-white transition-colors ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    >
                                        {isLoading ? 'Đang đăng...' : 'Đăng'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*,video/*" onChange={handleFileChange} />
                </div>
            </div>
        </div>
    );
}