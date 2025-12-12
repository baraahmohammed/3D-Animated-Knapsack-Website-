import { motion } from 'motion/react';
import { ChevronRight, Package, GraduationCap, User, BookOpen, Weight, DollarSign } from 'lucide-react';

interface TitlePageProps {
  onNext: () => void;
}

export function TitlePage({ onNext }: TitlePageProps) {
  // Sample items for 3D visualization
  const sampleItems = [
    { id: 1, weight: 10, value: 60, x: -120, y: -80 },
    { id: 2, weight: 20, value: 100, x: 120, y: -80 },
    { id: 3, weight: 30, value: 120, x: -120, y: 80 },
    { id: 4, weight: 15, value: 75, x: 120, y: 80 },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center pt-20 pb-8 px-8 relative overflow-hidden">
      {/* Enhanced Animated background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Floating particles */}
        {[...Array(40)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-purple-400 rounded-full opacity-20"
            initial={{ 
              x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1920),
              y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 1080),
            }}
            animate={{
              x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1920),
              y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 1080),
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: 10 + Math.random() * 20,
              repeat: Infinity,
              ease: "linear"
            }}
          />
        ))}
        
        {/* 3D Floating boxes with depth */}
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={`box-${i}`}
            className="absolute"
            initial={{ 
              x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1920),
              y: -100,
              rotateZ: Math.random() * 360,
              z: Math.random() * -500,
            }}
            animate={{
              y: (typeof window !== 'undefined' ? window.innerHeight : 1080) + 100,
              rotateZ: Math.random() * 360 + 720,
              rotateX: [0, 180, 360],
              rotateY: [0, 180, 360],
              z: [Math.random() * -500, Math.random() * 100],
            }}
            transition={{
              duration: 15 + Math.random() * 10,
              repeat: Infinity,
              delay: i * 1.5,
              ease: "linear"
            }}
            style={{ transformStyle: 'preserve-3d' }}
          >
            <Package className="w-10 h-10 text-purple-400/40" />
          </motion.div>
        ))}

        {/* Wave animations */}
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={`wave-${i}`}
            className="absolute inset-0"
            animate={{
              backgroundPosition: ['0% 0%', '100% 100%'],
            }}
            transition={{ 
              duration: 20 + i * 5, 
              repeat: Infinity, 
              repeatType: 'reverse',
              delay: i * 2,
            }}
            style={{
              backgroundImage: `radial-gradient(circle at ${30 + i * 20}% ${40 + i * 15}%, rgba(168,85,247,${0.1 - i * 0.02}) 0%, transparent 50%)`,
              backgroundSize: '200% 200%',
            }}
          />
        ))}
      </div>

      <div className="max-w-5xl w-full relative z-10">
        {/* Main Title with Advanced 3D effect */}
        <motion.div
          initial={{ scale: 0, rotateY: -180, z: -500 }}
          animate={{ scale: 1, rotateY: 0, z: 0 }}
          transition={{ duration: 1.2, type: "spring", stiffness: 80 }}
          className="text-center mb-12"
          style={{ transformStyle: 'preserve-3d', perspective: '1000px' }}
        >
          {/* 3D Knapsack with floating items */}
          <div className="relative mb-12" style={{ perspective: '1200px' }}>
            {/* Central Knapsack/Bag */}
            <motion.div
              animate={{ 
                rotateY: [0, 20, -20, 0],
                y: [0, -30, 0],
                z: [0, 100, 0],
              }}
              transition={{ 
                duration: 8, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
              className="inline-block relative"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <motion.div
                animate={{
                  filter: [
                    'drop-shadow(0 0 40px rgba(168,85,247,0.8))',
                    'drop-shadow(0 0 80px rgba(236,72,153,0.8))',
                    'drop-shadow(0 0 40px rgba(168,85,247,0.8))',
                  ],
                  scale: [1, 1.1, 1],
                }}
                transition={{ duration: 4, repeat: Infinity }}
                className="relative"
              >
                <Package className="w-56 h-56 text-purple-400" strokeWidth={1.5} />
                
                {/* Capacity indicator on bag */}
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gradient-to-br from-purple-500 to-pink-500 text-white rounded-full w-20 h-20 flex items-center justify-center shadow-2xl"
                  style={{ transformStyle: 'preserve-3d', zIndex: 10 }}
                >
                  <div className="text-center">
                    <div className="text-xs opacity-80">Capacity</div>
                    <div className="text-xl">50kg</div>
                  </div>
                </motion.div>
              </motion.div>

              {/* Floating items around the bag */}
              {sampleItems.map((item, index) => (
                <motion.div
                  key={item.id}
                  className="absolute"
                  initial={{
                    x: item.x,
                    y: item.y,
                  }}
                  animate={{
                    x: [item.x, item.x + 20, item.x - 20, item.x],
                    y: [item.y, item.y - 30, item.y + 10, item.y],
                    rotateZ: [0, 360],
                    rotateY: [0, 180, 360],
                    z: [0, 50, -50, 0],
                  }}
                  transition={{
                    duration: 6 + index,
                    repeat: Infinity,
                    delay: index * 0.5,
                    ease: "easeInOut"
                  }}
                  style={{ 
                    transformStyle: 'preserve-3d',
                    left: '50%',
                    top: '50%',
                  }}
                >
                  <motion.div
                    whileHover={{ scale: 1.2, z: 100 }}
                    className="bg-gradient-to-br from-pink-500 to-purple-600 rounded-xl p-3 shadow-2xl border-2 border-white/30 cursor-pointer"
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    <div className="text-white text-xs space-y-1">
                      <div className="flex items-center gap-1">
                        <Weight className="w-3 h-3" />
                        <span>{item.weight}kg</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <DollarSign className="w-3 h-3" />
                        <span>{item.value}</span>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              ))}
            </motion.div>
          </div>
          
          {/* Animated Title */}
          <div className="relative mb-8">
            <motion.h1
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-white mb-4 relative"
              style={{ 
                textShadow: '0 10px 30px rgba(0,0,0,0.5), 0 0 60px rgba(168,85,247,0.5)',
              }}
            >
              <motion.span
                animate={{
                  backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                  textShadow: [
                    '0 10px 30px rgba(0,0,0,0.5), 0 0 60px rgba(168,85,247,0.5)',
                    '0 10px 30px rgba(0,0,0,0.5), 0 0 80px rgba(236,72,153,0.7)',
                    '0 10px 30px rgba(0,0,0,0.5), 0 0 60px rgba(168,85,247,0.5)',
                  ],
                  scale: [1, 1.02, 1],
                }}
                transition={{ duration: 3, repeat: Infinity }}
                style={{
                  background: 'linear-gradient(90deg, #a855f7, #ec4899, #8b5cf6, #a855f7)',
                  backgroundSize: '200% auto',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Knapsack Problem
              </motion.span>
            </motion.h1>
          </div>
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="relative"
          >
            <motion.p
              className="text-purple-200 text-xl mb-2"
              animate={{
                opacity: [0.7, 1, 0.7],
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              Visualization &amp; Algorithm Comparison
            </motion.p>
            <p className="text-purple-300">Greedy vs Dynamic Programming Approaches</p>
          </motion.div>
        </motion.div>

        {/* Information Cards with 3D perspective */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.7, duration: 0.6 }}
          className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 shadow-2xl mb-8"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <div className="grid md:grid-cols-2 gap-6">
            {/* Student Info */}
            <motion.div
              whileHover={{ scale: 1.05, rotateY: 5, z: 50 }}
              transition={{ type: "spring", stiffness: 300 }}
              className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl p-6 border border-white/10"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div className="flex items-center gap-3 mb-4">
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                >
                  <User className="w-6 h-6 text-purple-300" />
                </motion.div>
                <p className="text-purple-300">Student</p>
              </div>
              <h3 className="text-white mb-2">Baraah Mohammed</h3>
              <p className="text-purple-200 text-sm">ID: 812493778</p>
            </motion.div>

            {/* Supervisor Info */}
            <motion.div
              whileHover={{ scale: 1.05, rotateY: -5, z: 50 }}
              transition={{ type: "spring", stiffness: 300 }}
              className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-xl p-6 border border-white/10"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div className="flex items-center gap-3 mb-4">
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                >
                  <GraduationCap className="w-6 h-6 text-cyan-300" />
                </motion.div>
                <p className="text-cyan-300">Supervisor</p>
              </div>
              <h3 className="text-white">Dr. Mona Elbedwehy</h3>
            </motion.div>
          </div>

          {/* Department */}
          <motion.div
            whileHover={{ scale: 1.03, z: 50 }}
            transition={{ type: "spring", stiffness: 300 }}
            className="mt-6 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-xl p-6 border border-white/10"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <div className="flex items-center justify-center gap-3">
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              >
                <BookOpen className="w-6 h-6 text-emerald-300" />
              </motion.div>
              <p className="text-emerald-300">Department:</p>
              <h3 className="text-white">Computer Science</h3>
            </div>
          </motion.div>
        </motion.div>

        {/* Start Button with 3D effect */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="text-center"
        >
          <motion.button
            onClick={onNext}
            whileHover={{ scale: 1.15, rotateX: 10, z: 50 }}
            whileTap={{ scale: 0.95 }}
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-12 py-5 rounded-full inline-flex items-center gap-3 shadow-2xl shadow-purple-500/50 relative overflow-hidden"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Animated shine effect */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
              animate={{
                x: ['-100%', '200%'],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                repeatDelay: 1,
              }}
            />
            <span className="relative z-10 text-lg">Begin Visualization</span>
            <motion.div
              animate={{ x: [0, 5, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="relative z-10"
            >
              <ChevronRight className="w-6 h-6" />
            </motion.div>
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}