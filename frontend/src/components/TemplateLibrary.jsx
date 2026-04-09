import { motion } from 'framer-motion';
import { 
  User, 
  Rocket, 
  Utensils, 
  PenTool, 
  ShoppingBag, 
  Briefcase, 
  Star, 
  Calendar, 
  Smartphone, 
  BarChart3, 
  Camera, 
  Zap 
} from 'lucide-react';

const templates = [
  {
    id: 'portfolio',
    name: 'Portfolio',
    icon: User,
    description: 'Showcase your work and skills',
    color: 'from-blue-500 to-purple-600',
    prompt: 'Create a modern, responsive portfolio website featuring a hero section with animated background and call-to-action, about me section with professional photo placeholder, skills showcase using CSS Grid with hover animations, project gallery with filterable categories and lightbox effects, testimonials carousel, contact form with validation, and smooth scroll navigation. Use a clean, minimal design with dark/light mode toggle and mobile-first approach.'
  },
  {
    id: 'saas-landing',
    name: 'SaaS Landing',
    icon: Rocket,
    description: 'Convert visitors to customers',
    color: 'from-green-500 to-teal-600',
    prompt: 'Build a high-converting SaaS landing page with compelling hero section featuring value proposition and demo video placeholder, features grid with icons and descriptions, pricing table with 3 tiers and comparison chart, customer testimonials with company logos, FAQ accordion section, and prominent call-to-action buttons throughout. Include trust badges, social proof counters, and mobile-responsive design with smooth scrolling animations.'
  },
  {
    id: 'restaurant',
    name: 'Restaurant',
    icon: Utensils,
    description: 'Showcase menu and ambiance',
    color: 'from-orange-500 to-red-600',
    prompt: 'Design a restaurant website with appetizing hero banner featuring signature dish, about us section with chef story, interactive menu with categories and prices, photo gallery showcasing ambiance and food, reservation form with date/time picker, location and contact information with embedded map placeholder, opening hours display, and customer reviews section. Use warm colors and food-focused imagery with mobile-friendly design.'
  },
  {
    id: 'blog',
    name: 'Blog',
    icon: PenTool,
    description: 'Share your thoughts and ideas',
    color: 'from-purple-500 to-pink-600',
    prompt: 'Create a modern blog website with featured article hero section, article grid layout with thumbnails and excerpts, sidebar with categories and popular posts, author bio section with social links, newsletter signup form, search functionality placeholder, and clean typography focused design. Include article pagination, reading time estimates, and responsive layout optimized for readability across all devices.'
  },
  {
    id: 'ecommerce',
    name: 'E-commerce',
    icon: ShoppingBag,
    description: 'Sell products online',
    color: 'from-pink-500 to-rose-600',
    prompt: 'Build an e-commerce product showcase with hero banner featuring bestseller, product grid with filtering options, individual product cards with images and quick view, shopping cart sidebar, customer reviews and ratings, featured collections section, newsletter signup with discount offer, and trust badges. Include product search bar, wishlist functionality placeholder, and mobile-optimized checkout flow design.'
  },
  {
    id: 'agency',
    name: 'Agency',
    icon: Briefcase,
    description: 'Professional service showcase',
    color: 'from-indigo-500 to-blue-600',
    prompt: 'Design a creative agency website with bold hero section showcasing recent work, services offered with detailed descriptions, team member profiles with photos and expertise, client testimonials and case studies, project portfolio with before/after examples, contact form with project brief questionnaire, and company values section. Use modern typography, creative layouts, and professional color scheme.'
  },
  {
    id: 'personal-brand',
    name: 'Personal Brand',
    icon: Star,
    description: 'Build your personal presence',
    color: 'from-yellow-500 to-orange-600',
    prompt: 'Create a personal branding website with compelling hero introduction, professional journey timeline, expertise and skills highlights, speaking engagements and media appearances, blog/thought leadership section, social media integration, contact and collaboration form, and downloadable resources section. Focus on storytelling, personal photography placeholders, and authentic voice throughout the design.'
  },
  {
    id: 'event',
    name: 'Event Page',
    icon: Calendar,
    description: 'Promote and manage events',
    color: 'from-teal-500 to-cyan-600',
    prompt: 'Build an event landing page with eye-catching hero featuring event details and countdown timer, speaker lineup with photos and bios, event schedule and agenda, venue information with map integration, ticket pricing and registration form, sponsor showcase section, and event highlights from previous years. Include social media feed placeholder and mobile-friendly responsive design.'
  },
  {
    id: 'app-landing',
    name: 'App Landing',
    icon: Smartphone,
    description: 'Showcase mobile applications',
    color: 'from-cyan-500 to-blue-600',
    prompt: 'Design an app landing page with device mockups showcasing app interface, key features breakdown with screenshots, download buttons for app stores, user testimonials and ratings, app demo video section, privacy and security information, support and FAQ section, and beta signup form. Use modern gradients, device frames, and mobile-first responsive design approach.'
  },
  {
    id: 'dashboard',
    name: 'Dashboard UI',
    icon: BarChart3,
    description: 'Data visualization interface',
    color: 'from-emerald-500 to-green-600',
    prompt: 'Create a dashboard interface with sidebar navigation, header with user profile and notifications, analytics cards with key metrics, interactive charts and graphs placeholders, data tables with sorting and filtering, progress indicators and status badges, calendar widget, and task list component. Use clean layout, consistent spacing, and professional color scheme suitable for business applications.'
  },
  {
    id: 'photography',
    name: 'Photography',
    icon: Camera,
    description: 'Visual portfolio showcase',
    color: 'from-slate-500 to-gray-600',
    prompt: 'Build a photography portfolio with full-screen image gallery, portfolio categories with filtering, about photographer section with artistic bio, services and pricing information, client testimonials with wedding/event photos, booking inquiry form, contact details with studio location, and blog section for photography tips. Emphasize visual storytelling with minimal text and image-focused layout design.'
  },
  {
    id: 'startup',
    name: 'Startup',
    icon: Zap,
    description: 'Launch your next big idea',
    color: 'from-violet-500 to-purple-600',
    prompt: 'Design a startup website with compelling value proposition hero, problem/solution explanation, product demo with screenshots or video, founding team introduction, investor and partner logos, roadmap and milestones, early access signup form, and company blog section. Include press mentions, user testimonials, and clear call-to-action for beta testing or investment inquiries with modern, innovative design aesthetic.'
  }
];

function TemplateLibrary({ onTemplateSelect, isDarkMode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`w-full ${
        isDarkMode ? 'bg-[#0d0d0d]' : 'bg-white'
      }`}
    >
      {/* Header */}
      <div className="text-center py-16 px-4">
        <motion.h1
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className={`text-5xl font-bold mb-4 ${
            isDarkMode ? 'text-white' : 'text-gray-900'
          }`}
        >
          Choose Your Template
        </motion.h1>
        <motion.p
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className={`text-xl ${
            isDarkMode ? 'text-white/70' : 'text-gray-600'
          }`}
        >
          Start with a professional template and customize it with AI
        </motion.p>
      </div>

      {/* Template Grid */}
      <div className="max-w-7xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {templates.map((template, index) => {
            const IconComponent = template.icon;
            return (
              <motion.div
                key={template.id}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -5, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onTemplateSelect(template)}
                className={`p-6 rounded-2xl cursor-pointer transition-all duration-300 group relative ${
                  isDarkMode
                    ? 'bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20'
                    : 'bg-gray-50 border border-gray-200 hover:bg-white hover:border-gray-300 hover:shadow-xl'
                }`}
              >
                {/* Icon with gradient background */}
                <div className={`w-16 h-16 rounded-xl bg-gradient-to-r ${template.color} p-4 mb-4 group-hover:scale-110 transition-transform`}>
                  <IconComponent size={32} className="text-white" />
                </div>

                {/* Template info */}
                <h3 className={`text-xl font-semibold mb-2 ${
                  isDarkMode ? 'text-white' : 'text-gray-900'
                }`}>
                  {template.name}
                </h3>
                <p className={`text-sm ${
                  isDarkMode ? 'text-white/60' : 'text-gray-500'
                }`}>
                  {template.description}
                </p>

                {/* Hover effect overlay */}
                <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r ${template.color} opacity-0 group-hover:opacity-5 transition-opacity pointer-events-none`} />
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Footer note */}
      <div className="text-center pb-16">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className={`text-sm ${
            isDarkMode ? 'text-white/40' : 'text-gray-400'
          }`}
        >
          All templates are generated with AI and fully customizable
        </motion.p>
      </div>
    </motion.div>
  );
}

export default TemplateLibrary;