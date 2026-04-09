import { motion } from 'framer-motion';

function TemplateCard({ template, onSelect, index }) {
  const gradients = {
    Portfolio: 'from-purple-500 to-pink-500',
    'SaaS Landing': 'from-blue-500 to-cyan-500', 
    Restaurant: 'from-orange-500 to-red-500',
    Blog: 'from-green-500 to-teal-500',
    'E-commerce': 'from-yellow-500 to-orange-500',
    Agency: 'from-indigo-500 to-purple-500',
    'Personal Brand': 'from-pink-500 to-rose-500',
    'Event Page': 'from-red-500 to-pink-500',
    'App Landing': 'from-cyan-500 to-blue-500',
    'Dashboard UI': 'from-gray-600 to-gray-800',
    Photography: 'from-teal-500 to-green-500',
    Startup: 'from-violet-500 to-purple-500'
  };

  const categoryColors = {
    Business: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    Personal: 'bg-green-500/20 text-green-400 border-green-500/30',
    Creative: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    'E-commerce': 'bg-orange-500/20 text-orange-400 border-orange-500/30'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      whileHover={{ y: -5 }}
      className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-all duration-300 group cursor-pointer"
      onClick={() => onSelect(template)}
    >
      {/* Template Preview */}
      <div className={`aspect-video bg-gradient-to-br ${gradients[template.name] || 'from-gray-600 to-gray-800'} rounded-xl mb-4 relative overflow-hidden group-hover:scale-105 transition-transform duration-300`}>
        {/* Preview Content */}
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
          <div className="text-white/80 text-4xl">
            {template.icon}
          </div>
        </div>
        
        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-white text-gray-900 font-semibold px-6 py-2 rounded-lg shadow-lg"
          >
            Use Template
          </motion.button>
        </div>
      </div>

      {/* Template Info */}
      <div className="space-y-3">
        {/* Category Tag */}
        <div className="flex items-center justify-between">
          <span className={`text-xs font-medium px-3 py-1 rounded-full border ${categoryColors[template.category] || 'bg-gray-500/20 text-gray-400 border-gray-500/30'}`}>
            {template.category}
          </span>
        </div>

        {/* Name */}
        <h3 className="text-lg font-semibold text-white group-hover:text-[#6c63ff] transition-colors">
          {template.name}
        </h3>

        {/* Description */}
        <p className="text-sm text-gray-400 leading-relaxed line-clamp-2">
          {template.description}
        </p>

        {/* Features */}
        <div className="flex flex-wrap gap-1">
          {template.features?.slice(0, 3).map((feature, idx) => (
            <span
              key={idx}
              className="text-xs bg-white/10 text-gray-300 px-2 py-1 rounded-md"
            >
              {feature}
            </span>
          ))}
          {template.features?.length > 3 && (
            <span className="text-xs text-gray-500">
              +{template.features.length - 3} more
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default TemplateCard;