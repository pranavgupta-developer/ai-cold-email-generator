import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import * as Avatar from '@radix-ui/react-avatar';
import { useAuthStore } from '../../store/useAuthStore.js';
import { 
  Menu, 
  X, 
  LayoutDashboard, 
  Settings as SettingsIcon, 
  LogOut, 
  PlusCircle,
  Mail,
  Rocket
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion'; // eslint-disable-line no-unused-vars

export function Navbar() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  const navLinks = [
    { name: 'Generate', path: '/generate', icon: <PlusCircle className="w-4 h-4" /> },
    { name: 'Outreach', path: '/outreach', icon: <Rocket className="w-4 h-4" /> },
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/5 bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 transition-all hover:opacity-80 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/10 shadow-indigo transition-transform group-hover:scale-105">
            <Mail className="h-5 w-5 text-indigo-400" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white hidden sm:block">MailCraft AI</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          {user ? (
            <>
              <div className="flex items-center gap-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                      location.pathname === link.path 
                        ? 'text-white bg-white/5' 
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {link.icon}
                    {link.name}
                  </Link>
                ))}
              </div>

              <div className="h-8 w-px bg-white/10 mx-2" />

              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 transition-all hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 group">
                    <Avatar.Root className="flex h-full w-full items-center justify-center overflow-hidden rounded-xl">
                      <Avatar.Fallback className="flex h-full w-full items-center justify-center bg-indigo-500/20 text-xs font-bold text-indigo-300">
                        {initials}
                      </Avatar.Fallback>
                    </Avatar.Root>
                  </button>
                </DropdownMenu.Trigger>

                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    align="end"
                    sideOffset={8}
                    className="z-50 min-w-[220px] overflow-hidden rounded-2xl border border-white/10 bg-slate-900 p-1.5 shadow-2xl animate-in fade-in-0 zoom-in-95"
                  >
                    <div className="px-3 py-3 mb-1">
                      <p className="text-sm font-semibold text-white">{user.name}</p>
                      <p className="truncate text-xs text-slate-500 mt-0.5">{user.email}</p>
                    </div>
                    
                    <DropdownMenu.Separator className="h-px bg-white/5 my-1.5" />
                    
                    <DropdownMenu.Item asChild>
                      <Link
                        to="/settings"
                        className="relative flex cursor-default select-none items-center rounded-lg px-3 py-2.5 text-sm text-slate-300 outline-none transition-colors focus:bg-white/5 focus:text-white"
                      >
                        <SettingsIcon className="mr-2 h-4 w-4 opacity-70" />
                        Settings
                      </Link>
                    </DropdownMenu.Item>

                    <DropdownMenu.Separator className="h-px bg-white/5 my-1.5" />

                    <DropdownMenu.Item 
                      onClick={logout}
                      className="relative flex cursor-default select-none items-center rounded-lg px-3 py-2.5 text-sm text-red-400 outline-none transition-colors focus:bg-red-500/10 focus:text-red-300"
                    >
                      <LogOut className="mr-2 h-4 w-4 opacity-70" />
                      Sign out
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            </>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">
                Sign In
              </Link>
              <Link to="/register" className="btn-primary py-2 text-sm px-6">
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="md:hidden p-2 text-slate-400 hover:text-white transition-colors"
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-white/5 bg-slate-950 overflow-hidden"
          >
            <div className="px-4 py-6 space-y-4">
              {user ? (
                <>
                  {navLinks.map((link) => (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center gap-3 text-lg font-medium text-slate-300 hover:text-white"
                    >
                      <div className="p-2 rounded-lg bg-white/5">
                        {link.icon}
                      </div>
                      {link.name}
                    </Link>
                  ))}
                  <Link
                    to="/settings"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-3 text-lg font-medium text-slate-300 hover:text-white"
                  >
                    <div className="p-2 rounded-lg bg-white/5">
                      <SettingsIcon className="w-4 h-4" />
                    </div>
                    Settings
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-3 text-lg font-medium text-red-400 hover:text-red-300"
                  >
                    <div className="p-2 rounded-lg bg-red-500/5">
                      <LogOut className="w-4 h-4" />
                    </div>
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-3">
                  <Link 
                    to="/login" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full text-center py-3 font-medium text-slate-300 border border-white/10 rounded-xl"
                  >
                    Sign In
                  </Link>
                  <Link 
                    to="/register" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full text-center py-3 font-medium bg-indigo-600 text-white rounded-xl shadow-indigo"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
