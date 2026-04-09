export const templates = [
  {
    id: 1,
    name: 'Portfolio',
    category: 'Personal',
    gradient: 'from-purple-500 to-pink-500',
    icon: '💼',
    description: 'Showcase your work and skills with a clean, professional portfolio website.',
    features: ['Hero Section', 'Project Gallery', 'About Page', 'Contact Form', 'Skills Section'],
    prompt: 'Build a stunning personal portfolio website with hero section, about me, skills with progress bars, projects grid, and contact form. Dark theme with purple accents.'
  },
  {
    id: 2,
    name: 'SaaS Landing',
    category: 'Business',
    gradient: 'from-blue-500 to-cyan-500',
    icon: '🚀',
    description: 'Convert visitors into customers with a high-converting SaaS landing page.',
    features: ['Hero Banner', 'Features Grid', 'Pricing Table', 'Testimonials', 'CTA Sections'],
    prompt: 'Build a modern SaaS landing page with hero, features section, pricing table with 3 tiers, testimonials, and CTA. Clean white theme with blue accents.'
  },
  {
    id: 3,
    name: 'Restaurant',
    category: 'Business',
    gradient: 'from-orange-500 to-red-500',
    icon: '🍽️',
    description: 'Attract hungry customers with a mouth-watering restaurant website.',
    features: ['Menu Display', 'Location Map', 'Reservations', 'Photo Gallery', 'Reviews'],
    prompt: 'Build a restaurant website with hero image, menu sections, about us, gallery, reservations form, and contact. Warm elegant theme.'
  },
  {
    id: 4,
    name: 'Blog',
    category: 'Personal',
    gradient: 'from-green-500 to-teal-500',
    icon: '📝',
    description: 'Share your thoughts and expertise with a beautiful blog platform.',
    features: ['Article Layout', 'Categories', 'Search Bar', 'Author Bio', 'Comments'],
    prompt: 'Build a blog website with featured post hero, article grid with categories, sidebar with recent posts, newsletter signup, and footer.'
  },
  {
    id: 5,
    name: 'E-commerce',
    category: 'Business',
    gradient: 'from-yellow-500 to-orange-500',
    icon: '🛍️',
    description: 'Sell products online with a professional e-commerce storefront.',
    features: ['Product Grid', 'Shopping Cart', 'Checkout', 'Product Pages', 'User Accounts'],
    prompt: 'Build an e-commerce store with product grid, filters sidebar, product cards with hover effects, cart icon, and promotional banner.'
  },
  {
    id: 6,
    name: 'Agency',
    category: 'Business',
    gradient: 'from-indigo-500 to-purple-500',
    icon: '🎯',
    description: 'Showcase your agency\'s services and attract new clients.',
    features: ['Services Grid', 'Team Section', 'Case Studies', 'Client Logos', 'Contact'],
    prompt: 'Build a creative agency website with bold hero, services section, portfolio grid, team section, client logos, and contact form.'
  },
  {
    id: 7,
    name: 'Personal Brand',
    category: 'Personal',
    gradient: 'from-pink-500 to-rose-500',
    icon: '⭐',
    description: 'Build your personal brand and establish your online presence.',
    features: ['Bio Section', 'Social Links', 'Content Feed', 'Speaking Events', 'Media Kit'],
    prompt: 'Build a personal brand website with fullscreen hero, about section, services offered, testimonials, and newsletter signup. Minimalist elegant design.'
  },
  {
    id: 8,
    name: 'Event Page',
    category: 'Creative',
    gradient: 'from-violet-500 to-purple-500',
    icon: '🎪',
    description: 'Promote your event and manage attendee registrations.',
    features: ['Event Details', 'Schedule', 'Speakers', 'Registration', 'Venue Info'],
    prompt: 'Build an event landing page with countdown timer, event details, speakers grid, schedule timeline, ticket pricing, and venue map section.'
  },
  {
    id: 9,
    name: 'App Landing',
    category: 'Business',
    gradient: 'from-cyan-500 to-blue-500',
    icon: '📱',
    description: 'Drive app downloads with a compelling mobile app landing page.',
    features: ['App Preview', 'Download Links', 'Features List', 'Screenshots', 'Reviews'],
    prompt: 'Build a mobile app landing page with phone mockup hero, features list, screenshots carousel, download buttons, and reviews section.'
  },
  {
    id: 10,
    name: 'Dashboard UI',
    category: 'Creative',
    gradient: 'from-slate-500 to-gray-500',
    icon: '📊',
    description: 'Create a data-rich dashboard interface for business analytics.',
    features: ['Charts & Graphs', 'Data Tables', 'Sidebar Nav', 'Cards Layout', 'Filters'],
    prompt: 'Build a dashboard UI with sidebar navigation, stats cards, line chart, recent activity table, and notifications panel. Dark professional theme.'
  },
  {
    id: 11,
    name: 'Photography',
    category: 'Creative',
    gradient: 'from-amber-500 to-yellow-500',
    icon: '📸',
    description: 'Display your photography portfolio in a stunning visual gallery.',
    features: ['Photo Gallery', 'Lightbox', 'Collections', 'Client Portal', 'Booking'],
    prompt: 'Build a photography portfolio with fullscreen masonry gallery, about section, packages pricing, client testimonials, and booking form. Dark minimal theme.'
  },
  {
    id: 12,
    name: 'Startup',
    category: 'Business',
    gradient: 'from-teal-500 to-green-500',
    icon: '💡',
    description: 'Launch your startup with a compelling company website.',
    features: ['Company Story', 'Product Demo', 'Team Bios', 'Investor Info', 'Careers'],
    prompt: 'Build a startup website with animated hero, problem and solution sections, how it works steps, team grid, investors section, and waitlist signup form.'
  }
];

export const getTemplateById = (id) => {
  return templates.find(template => template.id === parseInt(id));
};

export const getTemplatesByCategory = (category) => {
  return templates.filter(template => template.category === category);
};