import { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';

function ProjectCard({ project, onOpen, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(project.name);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleNameSave = () => {
    if (editedName.trim() && editedName !== project.name) {
      // TODO: Add API call to update project name
      project.name = editedName.trim();
      toast.success('Project name updated!');
    }
    setIsEditing(false);
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
      setIsDeleting(true);
      try {
        await onDelete(project.id);
        toast.success('Project deleted successfully!');
      } catch (error) {
        toast.error('Failed to delete project');
        setIsDeleting(false);
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
      className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-all duration-300 group"
    >
      {/* Project Preview */}
      <div className="aspect-video bg-gradient-to-br from-[#6c63ff]/20 to-[#00d4aa]/20 rounded-xl mb-4 flex items-center justify-center group-hover:from-[#6c63ff]/30 group-hover:to-[#00d4aa]/30 transition-all duration-300">
        <div className="text-4xl opacity-50">🌐</div>
      </div>

      {/* Project Info */}
      <div className="space-y-3">
        {/* Name */}
        <div>
          {isEditing ? (
            <div className="flex gap-2">
              <input
                type="text"
                value={editedName}
                onChange={(e) => setEditedName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleNameSave();
                  if (e.key === 'Escape') {
                    setEditedName(project.name);
                    setIsEditing(false);
                  }
                }}
                className="flex-1 bg-white/10 border border-white/20 rounded-lg px-3 py-1 text-white focus:outline-none focus:border-[#6c63ff] transition-colors"
                autoFocus
                onBlur={handleNameSave}
              />
            </div>
          ) : (
            <h3
              onClick={() => setIsEditing(true)}
              className="text-lg font-semibold text-white cursor-pointer hover:text-[#6c63ff] transition-colors line-clamp-1"
              title="Click to edit"
            >
              {project.name}
            </h3>
          )}
        </div>

        {/* Metadata */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            Last modified: {formatDate(project.updated_at || project.created_at)}
          </div>
          
          {project.deployed_url && (
            <div className="flex items-center gap-2 text-sm">
              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
              <a 
                href={project.deployed_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-blue-300 transition-colors truncate"
                onClick={(e) => e.stopPropagation()}
              >
                View Live Site
              </a>
            </div>
          )}

          {project.versions && (
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
              {project.versions.length} version{project.versions.length !== 1 ? 's' : ''}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onOpen(project)}
            className="flex-1 bg-gradient-to-r from-[#6c63ff] to-[#00d4aa] hover:from-[#5b56f0] hover:to-[#00c4a0] text-white font-semibold py-2 px-4 rounded-lg transition-all duration-300"
          >
            Open
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleDelete}
            disabled={isDeleting}
            className="bg-red-500/20 hover:bg-red-500/30 text-red-400 hover:text-red-300 border border-red-500/30 hover:border-red-400/50 px-4 py-2 rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isDeleting ? (
              <div className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
            ) : (
              '🗑️'
            )}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

export default ProjectCard;