import { motion } from 'motion/react';
import { Home, Settings, Code, BarChart3, GitCompare } from 'lucide-react';

interface NavigationBarProps {
  currentPage: number;
  onNavigate: (page: number) => void;
}

export function NavigationBar({ currentPage, onNavigate }: NavigationBarProps) {
  const pages = [
    { id: 0, name: 'Home', icon: Home },
    { id: 1, name: 'Setup', icon: Settings },
    { id: 2, name: 'Greedy', icon: BarChart3 },
    { id: 3, name: 'Dynamic', icon: Code },
    { id: 4, name: 'Pseudocode', icon: Code },
    { id: 5, name: 'Comparison', icon: GitCompare },
  ];

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-slate-900/95 via-purple-900/95 to-slate-900/95 backdrop-blur-lg border-b border-white/10 shadow-2xl"
    >
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-2 text-white cursor-pointer"
            onClick={() => onNavigate(0)}
          >
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            >
              <Settings className="w-6 h-6 text-purple-400" />
            </motion.div>
            <span>Knapsack Visualizer</span>
          </motion.div>

          <div className="flex items-center gap-2">
            {pages.map((page) => {
              const Icon = page.icon;
              const isActive = currentPage === page.id;
              
              return (
                <motion.button
                  key={page.id}
                  onClick={() => onNavigate(page.id)}
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/50'
                      : 'bg-white/10 text-white/70 hover:bg-white/20 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm hidden md:inline">{page.name}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
