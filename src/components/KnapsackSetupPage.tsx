import { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronRight, ChevronLeft, RotateCcw, Package } from 'lucide-react';

interface KnapsackSetupPageProps {
  onNext: (config: KnapsackConfig) => void;
  onPrev: () => void;
}

export interface KnapsackConfig {
  capacity: number;
  items: { id: number; weight: number; value: number }[];
}

const DEFAULT_CONFIG: KnapsackConfig = {
  capacity: 50,
  items: [
    { id: 1, weight: 10, value: 60 },
    { id: 2, weight: 20, value: 100 },
    { id: 3, weight: 30, value: 120 },
  ],
};

export function KnapsackSetupPage({ onNext, onPrev }: KnapsackSetupPageProps) {
  const [capacity, setCapacity] = useState(DEFAULT_CONFIG.capacity);
  const [itemCount, setItemCount] = useState(DEFAULT_CONFIG.items.length);
  const [items, setItems] = useState(DEFAULT_CONFIG.items);

  const handleItemCountChange = (count: number) => {
    setItemCount(count);
    const newItems = Array.from({ length: count }, (_, i) => ({
      id: i + 1,
      weight: items[i]?.weight || 10 + i * 10,
      value: items[i]?.value || 50 + i * 30,
    }));
    setItems(newItems);
  };

  const handleItemChange = (id: number, field: 'weight' | 'value', value: number) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const resetToDefault = () => {
    setCapacity(DEFAULT_CONFIG.capacity);
    setItemCount(DEFAULT_CONFIG.items.length);
    setItems(DEFAULT_CONFIG.items);
  };

  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
  const totalValue = items.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="min-h-screen pt-20 pb-8 px-8 relative overflow-hidden">
      {/* Animated background */}
      <motion.div
        className="absolute inset-0 opacity-10"
        animate={{
          backgroundPosition: ['0% 0%', '100% 100%'],
        }}
        transition={{ duration: 20, repeat: Infinity, repeatType: 'reverse' }}
        style={{
          backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
          backgroundSize: '50px 50px',
        }}
      />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-white mb-2">Problem Configuration</h1>
          <p className="text-purple-300">Set up your knapsack problem parameters</p>
        </motion.div>

        {/* Stats Panel */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-8 border border-white/20"
        >
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <p className="text-purple-300 mb-2">Knapsack Capacity</p>
              <p className="text-white text-3xl">{capacity} kg</p>
            </div>
            <div>
              <p className="text-purple-300 mb-2">Total Weight</p>
              <motion.p
                key={totalWeight}
                initial={{ scale: 1.3, color: '#a855f7' }}
                animate={{ scale: 1, color: '#ffffff' }}
                className="text-3xl"
              >
                {totalWeight} kg
              </motion.p>
            </div>
            <div>
              <p className="text-purple-300 mb-2">Total Value</p>
              <motion.p
                key={totalValue}
                initial={{ scale: 1.3, color: '#22c55e' }}
                animate={{ scale: 1, color: '#ffffff' }}
                className="text-3xl"
              >
                ${totalValue}
              </motion.p>
            </div>
          </div>
        </motion.div>

        {/* Configuration Form */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Left Panel */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20"
          >
            <h3 className="text-white mb-6">General Settings</h3>
            
            {/* Capacity Input */}
            <div className="mb-6">
              <label className="text-purple-300 mb-2 block">Knapsack Capacity (kg)</label>
              <input
                type="number"
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                min="1"
              />
            </div>

            {/* Item Count */}
            <div className="mb-6">
              <label className="text-purple-300 mb-2 block">Number of Items</label>
              <input
                type="number"
                value={itemCount}
                onChange={(e) => handleItemCountChange(Number(e.target.value))}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                min="1"
                max="10"
              />
            </div>

            {/* Reset Button */}
            <motion.button
              onClick={resetToDefault}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3 rounded-lg flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-5 h-5" />
              Reset to Default Values
            </motion.button>
          </motion.div>

          {/* 3D Visualization */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20"
            style={{ perspective: '1000px' }}
          >
            <h3 className="text-white mb-6">Problem Visualization</h3>
            <div className="relative h-64 flex items-center justify-center">
              {/* 3D Knapsack */}
              <motion.div
                animate={{ 
                  rotateY: [0, 360],
                  y: [0, -20, 0],
                }}
                transition={{ 
                  duration: 8, 
                  repeat: Infinity, 
                  ease: "easeInOut" 
                }}
                className="relative"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <Package className="w-32 h-32 text-purple-400 drop-shadow-[0_0_40px_rgba(168,85,247,0.6)]" />
                <div className="absolute -top-2 -right-2 bg-purple-500 text-white rounded-full w-12 h-12 flex items-center justify-center shadow-lg">
                  {capacity}
                </div>
              </motion.div>

              {/* Floating Items */}
              {items.slice(0, 3).map((item, index) => (
                <motion.div
                  key={item.id}
                  className="absolute"
                  animate={{
                    x: [
                      Math.cos(index * (Math.PI * 2 / 3)) * 100,
                      Math.cos((index * (Math.PI * 2 / 3)) + Math.PI) * 100,
                      Math.cos(index * (Math.PI * 2 / 3)) * 100,
                    ],
                    y: [
                      Math.sin(index * (Math.PI * 2 / 3)) * 80,
                      Math.sin((index * (Math.PI * 2 / 3)) + Math.PI) * 80,
                      Math.sin(index * (Math.PI * 2 / 3)) * 80,
                    ],
                    rotateZ: [0, 360],
                  }}
                  transition={{
                    duration: 10,
                    repeat: Infinity,
                    delay: index * 0.3,
                    ease: "linear"
                  }}
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <div className="bg-gradient-to-br from-pink-500 to-purple-500 rounded-lg p-2 text-white text-xs shadow-lg">
                    <div>W:{item.weight}</div>
                    <div>V:{item.value}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Items Configuration */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 mb-8"
        >
          <h3 className="text-white mb-6">Items Configuration</h3>
          <div className="grid md:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
            {items.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl p-4 border border-white/10"
              >
                <div className="flex items-center gap-2 mb-3">
                  <Package className="w-5 h-5 text-purple-400" />
                  <h4 className="text-white">Item {item.id}</h4>
                </div>
                
                <div className="space-y-3">
                  <div>
                    <label className="text-purple-300 text-sm block mb-1">Weight (kg)</label>
                    <input
                      type="number"
                      value={item.weight}
                      onChange={(e) => handleItemChange(item.id, 'weight', Number(e.target.value))}
                      className="w-full bg-white/10 border border-white/20 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                      min="1"
                    />
                  </div>
                  
                  <div>
                    <label className="text-purple-300 text-sm block mb-1">Value ($)</label>
                    <input
                      type="number"
                      value={item.value}
                      onChange={(e) => handleItemChange(item.id, 'value', Number(e.target.value))}
                      className="w-full bg-white/10 border border-white/20 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                      min="1"
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <motion.button
            onClick={onPrev}
            whileHover={{ scale: 1.05, x: -5 }}
            whileTap={{ scale: 0.95 }}
            className="bg-white/10 backdrop-blur-lg text-white px-6 py-3 rounded-full flex items-center gap-2 border border-white/20"
          >
            <ChevronLeft className="w-5 h-5" />
            Previous
          </motion.button>

          <motion.button
            onClick={() => onNext({ capacity, items })}
            whileHover={{ scale: 1.05, x: 5 }}
            whileTap={{ scale: 0.95 }}
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-3 rounded-full flex items-center gap-2 shadow-lg"
          >
            Start Visualization
            <ChevronRight className="w-5 h-5" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}
