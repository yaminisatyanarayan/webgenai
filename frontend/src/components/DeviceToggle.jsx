import { motion } from 'framer-motion';
import { Monitor, Tablet, Smartphone } from 'lucide-react';

function DeviceToggle({ deviceView, setDeviceView }) {
  const devices = [
    { id: 'desktop', icon: Monitor, label: 'Desktop' },
    { id: 'tablet', icon: Tablet, label: 'Tablet' },
    { id: 'mobile', icon: Smartphone, label: 'Mobile' }
  ];
  
  return (
    <div className="flex items-center gap-1 p-1 glass rounded-lg">
      {devices.map((device) => {
        const Icon = device.icon;
        return (
          <motion.button
            key={device.id}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setDeviceView(device.id)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
              deviceView === device.id
                ? 'bg-[#6c63ff] text-white'
                : 'text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            <Icon size={16} />
            <span className="text-sm font-medium">{device.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}

export default DeviceToggle;