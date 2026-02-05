import React, { useState, useEffect, useRef } from 'react';
import { 
    Home, Search, Compass, Film, MessageCircle, Heart, PlusSquare, 
    Menu, User, Moon, Sun, LogOut, X 
} from 'lucide-react';
import { getSearchHistoryApi } from '../../apis/search';

interface SidebarProps {
    activePage: string;
    onNavigate: (page: string) => void;
    onLogout: () => void;
    theme: string;           
    toggleTheme: () => void; 
}

const getMediaUrl = (path: string | null) => {
    if (!path) return "https://i.pinimg.com/736x/c6/e5/65/c6e56503cfdd87da299f72dc416023d4.jpg";
    if (path.startsWith('http')) return path;
    return `https://instagram.f8team.dev${path}`;
};

export default function Sidebar({ activePage, onNavigate, onLogout, theme, toggleTheme }: SidebarProps) {
    const [showMoreMenu, setShowMoreMenu] = useState(false);
    const [showSearchDrawer, setShowSearchDrawer] = useState(false);
    const [searchHistory, setSearchHistory] = useState<any[]>([]);
    const [isLoadingHistory, setIsLoadingHistory] = useState(false);
    
    const menuRef = useRef<HTMLDivElement>(null);
    const drawerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setShowMoreMenu(false);
            }
            if (drawerRef.current && !drawerRef.current.contains(event.target as Node) && showSearchDrawer) {
                const isSearchBtn = (event.target as HTMLElement).closest('.search-nav-item');
                if (!isSearchBtn) setShowSearchDrawer(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showSearchDrawer]);

    const fetchSearchHistory = async () => {
        setIsLoadingHistory(true);
        try {
            const res = await getSearchHistoryApi(20);
            setSearchHistory(res.data?.data || []);
        } catch (error) {
            console.error("❌ Lỗi khi lấy lịch sử tìm kiếm:", error);
        } finally {
            setIsLoadingHistory(false);
        }
    };

    const handleSearchClick = () => {
        const nextState = !showSearchDrawer;
        setShowSearchDrawer(nextState);
        if (nextState) fetchSearchHistory();
    };

    // --- LOGIC ĐIỀU HƯỚNG  ---
    const handleUserClick = (userId: string) => {
        if (typeof onNavigate === 'function') {
            
            
            // Bước 1: Lưu ID user vào localStorage
            localStorage.setItem('currentProfileId', userId);
            
            // Bước 2: Đóng Search Drawer ngay lập tức
            setShowSearchDrawer(false);
            
            // Bước 3: Điều hướng sang trang Profile
            
            onNavigate('profile');
        }
        console.log(userId);
        
    };

    const NavItem = ({ name, icon: Icon, page, isActive, onClick, className = "" }: any) => (
        <div 
            onClick={onClick || (() => {
                setShowSearchDrawer(false);
                onNavigate(page);
            })}
            className={`flex items-center gap-4 p-3 my-1 rounded-lg cursor-pointer transition-all duration-200 group
                ${isActive ? 'font-bold' : 'font-normal hover:bg-gray-100 dark:hover:bg-[#1a1a1a]'}
                ${className}
            `}
        >
            <Icon size={24} className={`transition-transform group-hover:scale-105 ${isActive ? 'stroke-[2.5px]' : ''}`} />
            <span className={`hidden md:block text-base ${showSearchDrawer ? 'md:hidden' : ''}`}>{name}</span>
        </div>
    );
    console.log(searchHistory);
    
    return (
        <>
            <div className={`fixed left-0 top-0 h-full border-r border-gray-300 dark:border-[#262626] bg-white dark:bg-black text-black dark:text-white z-[60] flex flex-col transition-all duration-300 
                ${showSearchDrawer ? 'w-[72px]' : 'w-[72px] md:w-[245px]'}`}>
                
                <div className="h-[90px] px-6 flex items-center mb-2">
                    {showSearchDrawer ? (
                         <div className="w-full flex justify-center cursor-pointer" onClick={() => {setShowSearchDrawer(false); onNavigate('home')}}>
                            <svg aria-label="Instagram" fill="currentColor" height="24" viewBox="0 0 24 24" width="24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.76-6.162 6.162s2.76 6.163 6.162 6.163 6.162-2.76 6.162-6.163c0-3.403-2.76-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"></path></svg>
                         </div>
                    ) : (
                        <div className="hidden md:block font-bold text-2xl cursor-pointer tracking-wider" style={{ fontFamily: 'Billabong, sans-serif' }} onClick={() => onNavigate('home')}>
                            Instagram
                        </div>
                    )}
                </div>

                <div className="flex-1 px-3 space-y-1">
                    <NavItem name="Trang chủ" icon={Home} page="home" isActive={activePage === 'home'} />
                    <NavItem className="search-nav-item" name="Tìm kiếm" icon={Search} isActive={showSearchDrawer} onClick={handleSearchClick} />
                    <NavItem name="Khám phá" icon={Compass} page="explore" isActive={activePage === 'explore'} />
                    <NavItem name="Reels" icon={Film} page="reels" isActive={activePage === 'reels'} />
                    <NavItem name="Tin nhắn" icon={MessageCircle} page="messages" isActive={activePage === 'messages'} />
                    <NavItem name="Thông báo" icon={Heart} page="notifications" isActive={activePage === 'notifications'} />
                    <NavItem name="Tạo" icon={PlusSquare} page="create" isActive={activePage === 'create'} />
                    <NavItem name="Trang cá nhân" icon={User} page="profile" isActive={activePage === 'profile'} />
                </div>

                <div className="px-3 pb-6 relative" ref={menuRef}>
                    {showMoreMenu && (
                        <div className="absolute bottom-16 left-3 w-[260px] bg-white dark:bg-[#262626] rounded-xl shadow-2xl border border-gray-200 dark:border-[#363636] p-1.5 z-[70]">
                            <div onClick={toggleTheme} className="flex items-center justify-between p-3 hover:bg-gray-100 dark:hover:bg-[#363636] rounded-lg cursor-pointer text-sm">
                                <div className="flex items-center gap-3">
                                    {theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
                                    <span>Chuyển chế độ</span>
                                </div>
                                <div className={`w-9 h-5 rounded-full relative transition-colors ${theme === 'dark' ? 'bg-[#efefef]' : 'bg-gray-300'}`}>
                                    <div className={`absolute top-[2px] left-[2px] w-4 h-4 rounded-full bg-black dark:bg-white transition-transform ${theme === 'dark' ? 'translate-x-4' : 'translate-x-0'}`}></div>
                                </div>
                            </div>
                            <div onClick={onLogout} className="flex items-center gap-3 p-3 hover:bg-gray-100 dark:hover:bg-[#363636] rounded-lg cursor-pointer text-sm text-red-500 font-semibold border-t dark:border-[#363636] mt-1">
                                <LogOut size={20} />
                                <span>Đăng xuất</span>
                            </div>
                        </div>
                    )}
                    <div onClick={() => setShowMoreMenu(!showMoreMenu)} className={`flex items-center gap-4 p-3 rounded-lg cursor-pointer transition-colors group ${showMoreMenu ? 'font-bold' : 'hover:bg-gray-100 dark:hover:bg-[#1a1a1a]'}`}>
                        <Menu size={24} className={`transition-transform group-hover:scale-105 ${showMoreMenu ? 'stroke-[3px]' : ''}`} />
                        <span className={`hidden md:block text-base ${showSearchDrawer ? 'md:hidden' : ''}`}>Xem thêm</span>
                    </div>
                </div>
            </div>

            <div ref={drawerRef} className={`fixed top-0 left-0 h-full bg-white dark:bg-black border-r border-gray-300 dark:border-[#262626] z-[55] transition-all duration-300 shadow-xl overflow-hidden ${showSearchDrawer ? 'translate-x-[72px] w-[397px]' : '-translate-x-full w-0'}`}>
                <div className="flex flex-col h-full w-[397px]">
                    <div className="px-6 pt-6 pb-4">
                        <h1 className="text-2xl font-bold mb-8">Tìm kiếm</h1>
                        <div className="relative">
                            <input type="text" placeholder="Tìm kiếm..." className="w-full bg-[#efefef] dark:bg-[#262626] rounded-lg py-2 px-4 focus:outline-none text-sm text-black dark:text-white" />
                        </div>
                    </div>
                    <hr className="border-gray-200 dark:border-[#262626] my-4" />
                    <div className="flex-1 overflow-y-auto px-6">
                        <div className="flex justify-between items-center mb-4">
                            <span className="font-bold text-black dark:text-white">Mới đây</span>
                            {searchHistory.length > 0 && <button className="text-[#0095f6] text-xs font-bold">Xóa tất cả</button>}
                        </div>

                        {isLoadingHistory ? (
                            <div className="flex justify-center pt-10">
                                <div className="w-5 h-5 border-2 border-gray-500 border-t-transparent rounded-full animate-spin"></div>
                            </div>
                        ) : searchHistory.length > 0 ? (
                            <div className="space-y-4 pb-4">
                                {searchHistory.map((item: any) => (
                                    
                                    <div key={item._id} className="flex items-center justify-between group">
                                        {/* GẮN SỰ KIỆN CLICK VÀO USER TRONG LỊCH SỬ */}
                                        <div 
                                            className="flex items-center gap-3 cursor-pointer flex-1"
                                            onClick={() => handleUserClick(item.searchedUserId?._id)}
                                        >
                                            <img 
                                                src={getMediaUrl(item.searchedUserId?.profilePicture)} 
                                                className="w-11 h-11 rounded-full object-cover border border-gray-100 dark:border-gray-800" 
                                                alt="avatar"
                                            />
                                            <div className="flex flex-col">
                                                <span className="text-sm font-bold leading-tight text-black dark:text-white">
                                                    {item.searchedUserId?.username}
                                                </span>
                                                <span className="text-sm text-[#a8a8a8]">
                                                    {item.searchedUserId?.fullName || item.searchedUserId?.username}
                                                </span>
                                            </div>
                                        </div>
                                        <button className="text-[#a8a8a8] hover:text-red-500 p-2"><X size={18} /></button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex items-center justify-center h-[200px]"><span className="text-[#a8a8a8] text-sm">Không có nội dung tìm kiếm gần đây.</span></div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}