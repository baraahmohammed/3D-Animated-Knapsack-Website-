import { motion } from 'motion/react';
import { Package } from 'lucide-react';

interface KnapsackItem3DProps {
  item: {
    id: number;
    weight: number;
    value: number;
    ratio?: number;
  };
  index: number;
  isSelected?: boolean;
  delay?: number;
  position?: 'initial' | 'selected' | 'rejected';
}

export function KnapsackItem3D({ item, index, isSelected, delay = 0, position = 'initial' }: KnapsackItem3DProps) {
  const getColor = () => {
    if (position === 'selected') return 'from-green-500 to-emerald-600';
    if (position === 'rejected') return 'from-red-500 to-rose-600';
    return 'from-purple-500 to-pink-500';
  };

  const getPosition = () => {
    if (position === 'selected') return { x: 0, y: -100, z: 100 };
    if (position === 'rejected') return { x: 200, y: 0, z: -100 };
    return { x: 0, y: 0, z: 0 };
  };

  const pos = getPosition();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0, rotateX: -90 }}
      animate={{ 
        opacity: 1, 
        scale: 1, 
        rotateX: 0,
        x: pos.x,
        y: pos.y,
        z: pos.z,
        rotateY: position === 'selected' ? 360 : 0
      }}
      transition={{ 
        delay, 
        duration: 0.8, 
        type: "spring",
        stiffness: 100
      }}
      className="relative"
      style={{ transformStyle: 'preserve-3d' }}
    >
      <motion.div
        whileHover={{ scale: 1.05, rotateY: 15, rotateX: 10 }}
        className={`bg-gradient-to-br ${getColor()} p-6 rounded-xl shadow-2xl border-2 border-white/30 relative`}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* 3D depth effect */}
        <div className="absolute inset-0 bg-black/20 rounded-xl transform translate-z-[-10px]" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <motion.div
              animate={{ rotateY: [0, 360] }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            >
              <Package className="w-8 h-8 text-white" />
            </motion.div>
            <span className="text-white">Item {item.id}</span>
          </div>
          
          <div className="space-y-2 text-white/90">
            <div className="flex justify-between">
              <span>Weight:</span>
              <span>{item.weight} kg</span>
            </div>
            <div className="flex justify-between">
              <span>Value:</span>
              <span>${item.value}</span>
            </div>
            {item.ratio !== undefined && (
              <div className="flex justify-between border-t border-white/30 pt-2">
                <span>Ratio:</span>
                <span>{item.ratio.toFixed(2)}</span>
              </div>
            )}
          </div>
        </div>

        {isSelected && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg"
          >
            <span>✓</span>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}
