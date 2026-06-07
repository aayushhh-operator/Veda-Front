import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Home, 
  Users, 
  FileText, 
  Sparkles, 
  FolderHeart, 
  Settings, 
  GraduationCap,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAssignmentStore } from '@/store/assignmentStore';

export default function Sidebar() {
  const pathname = usePathname();
  const isMobileSidebarOpen = useAssignmentStore((state) => state.isMobileSidebarOpen);
  const setMobileSidebarOpen = useAssignmentStore((state) => state.setMobileSidebarOpen);

  const menuItems = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'My Groups', href: '#', icon: Users },
    { name: 'Assignments', href: '/', icon: FileText, badge: 32 },
    { name: "AI Teacher's Toolkit", href: '/assignments/new', icon: Sparkles },
    { name: 'My Library', href: '#', icon: FolderHeart },
  ];

  const renderSidebarContent = (onItemClick?: () => void) => (
    <div className="flex flex-col justify-between h-full w-full">
      {/* Top Section */}
      <div className="flex flex-col gap-6 p-5">
        {/* Logo and close button on mobile */}
        <div className="flex items-center justify-between">
          <Link 
            href="/" 
            className="flex items-center gap-2.5 font-extrabold text-lg tracking-tight select-none"
            onClick={onItemClick}
          >
            <div className="bg-slate-900 w-8 h-8 rounded-lg text-white flex items-center justify-center font-black shadow-md shadow-slate-900/10">
              V
            </div>
            <span className="text-slate-900 font-extrabold text-xl">VedaAI</span>
          </Link>

          {/* Close button for mobile drawer */}
          <button 
            onClick={() => setMobileSidebarOpen(false)}
            className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 md:hidden transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* AI Teacher's Toolkit CTA button */}
        <Link href="/assignments/new" onClick={onItemClick}>
          <button className="w-full bg-slate-900 text-white rounded-full py-2.5 px-4 hover:bg-slate-800 flex items-center gap-2 justify-center text-xs font-semibold tracking-wide transition-all shadow-lg shadow-slate-900/15 hover:translate-y-[-1px] active:translate-y-[0px]">
            <Sparkles className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
            AI Teacher's Toolkit
          </button>
        </Link>

        {/* Navigation Menu */}
        <nav className="flex flex-col gap-1 mt-4">
          {menuItems.map((item) => {
            const isActive = pathname === item.href || (item.name === 'Assignments' && pathname.startsWith('/assignments'));
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={onItemClick}
                className={cn(
                  "flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all group",
                  isActive 
                    ? "bg-slate-100/80 text-slate-900" 
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50/50"
                )}
              >
                <div className="flex items-center gap-3">
                  <item.icon className={cn(
                    "h-4 w-4 shrink-0 transition-colors",
                    isActive ? "text-slate-900" : "text-slate-400 group-hover:text-slate-600"
                  )} />
                  <span>{item.name}</span>
                </div>
                {item.badge !== undefined && (
                  <span className="bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full min-w-[20px] text-center shadow-sm shadow-rose-500/10">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section */}
      <div className="p-5 flex flex-col gap-4 border-t border-slate-50">
        {/* Settings link */}
        <Link
          href="#"
          onClick={onItemClick}
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-all"
        >
          <Settings className="h-4 w-4 text-slate-400" />
          <span>Settings</span>
        </Link>

        {/* School info card */}
        <div className="bg-[#F8F9FA] border border-slate-100 rounded-xl p-3 flex items-center gap-2.5 shadow-sm">
          <div className="bg-emerald-50 text-emerald-600 w-9 h-9 rounded-lg flex items-center justify-center border border-emerald-100 shrink-0">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-800 truncate leading-tight">
              Delhi Public School
            </p>
            <p className="text-[10px] text-slate-400 truncate leading-none mt-0.5">
              Bokaro Steel City
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Persistent) */}
      <aside className="hidden md:flex w-64 bg-white border-r border-slate-100 flex-col justify-between h-screen sticky top-0 shrink-0 shadow-[4px_0_24px_-4px_rgba(0,0,0,0.03)] z-30">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer (Slide-out) */}
      {/* Backdrop */}
      {isMobileSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 z-40 md:hidden backdrop-blur-sm transition-opacity duration-300"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Sliding Panel */}
      <aside className={cn(
        "fixed inset-y-0 left-0 w-64 bg-white z-50 flex flex-col justify-between h-screen transition-transform duration-300 ease-out md:hidden shadow-2xl",
        isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        {renderSidebarContent(() => setMobileSidebarOpen(false))}
      </aside>
    </>
  );
}
