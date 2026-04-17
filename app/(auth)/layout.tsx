export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-orange-500 flex items-center justify-center mb-3">
            <span className="text-white text-xl font-bold">H</span>
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">HybridTrack</h1>
          <p className="text-sm text-gray-500 mt-1">Hybrid Athlete Dashboard</p>
        </div>
        {children}
      </div>
    </div>
  );
}
