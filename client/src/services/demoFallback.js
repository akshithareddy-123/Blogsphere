// Client-side stateful fallback engine when no backend server is reachable
// (e.g., static Vercel deployment without VITE_API_URL).
// Mirrors all Express API endpoints and seeds initial demo content in localStorage.

const STORAGE_KEY = 'blogsphere_demo_db_v1';

const createError = (status, message, config) => {
  const error = new Error(message);
  error.isAxiosError = true;
  error.config = config;
  error.response = {
    status,
    statusText: status === 404 ? 'Not Found' : status === 401 ? 'Unauthorized' : 'Error',
    headers: {},
    config,
    data: { success: false, message },
  };
  return error;
};

const createSuccess = (data, config, status = 200) => ({
  data,
  status,
  statusText: status === 201 ? 'Created' : 'OK',
  headers: {},
  config,
  request: {},
});

const slugifyText = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

const estimateReadingTime = (content) => {
  const words = String(content || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
};

const buildInitialDatabase = () => {
  const now = Date.now();
  const hoursAgo = (h) => new Date(now - h * 3600 * 1000).toISOString();
  const daysAgo = (d) => new Date(now - d * 86400 * 1000).toISOString();

  const users = [
    {
      _id: 'u_admin',
      name: 'Alex Vance (Admin)',
      username: 'alexvance',
      email: 'admin@blogsphere.com',
      password: 'admin123',
      role: 'admin',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80',
      bio: 'Platform Administrator & Chief Editor at BlogSphere. Ensuring community safety and top quality content.',
      isBanned: false,
      createdAt: daysAgo(90),
    },
    {
      _id: 'u_elena',
      name: 'Elena Rostova',
      username: 'elenarostova',
      email: 'author@blogsphere.com',
      password: 'author123',
      role: 'author',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
      bio: 'Staff Cloud Architect & Tech Evangelist. Writing about distributed systems, React, and scalable AI infrastructure.',
      isBanned: false,
      createdAt: daysAgo(75),
    },
    {
      _id: 'u_marcus',
      name: 'Marcus Chen',
      username: 'marcuschen',
      email: 'marcus@blogsphere.com',
      password: 'author123',
      role: 'author',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
      bio: 'Frontend Lead at HyperScale. UI/UX design fanatic, Tailwind CSS advocate, and open-source creator.',
      isBanned: false,
      createdAt: daysAgo(60),
    },
    {
      _id: 'u_reader',
      name: 'Sophia Miller',
      username: 'sophiamiller',
      email: 'reader@blogsphere.com',
      password: 'reader123',
      role: 'reader',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80',
      bio: 'Software engineering student & avid tech reader. Learning full-stack development and DevOps.',
      isBanned: false,
      createdAt: daysAgo(30),
    },
  ];

  const categories = [
    { _id: 'cat_1', name: 'Technology', slug: 'technology', description: 'Emerging tech innovations, software paradigms, and industry insights.', color: '#3b82f6', icon: 'Cpu' },
    { _id: 'cat_2', name: 'Web Development', slug: 'web-development', description: 'Frontend, backend, React, Next.js, and browser engineering.', color: '#10b981', icon: 'Code' },
    { _id: 'cat_3', name: 'AI & Machine Learning', slug: 'ai-machine-learning', description: 'LLMs, generative models, transformers, and practical AI applications.', color: '#8b5cf6', icon: 'Sparkles' },
    { _id: 'cat_4', name: 'Cloud & DevOps', slug: 'cloud-devops', description: 'Kubernetes, AWS, Docker, serverless architectures, and CI/CD pipelines.', color: '#f59e0b', icon: 'Cloud' },
    { _id: 'cat_5', name: 'UI/UX Design', slug: 'ui-ux-design', description: 'Design systems, accessibility, micro-interactions, and visual design.', color: '#ec4899', icon: 'Palette' },
    { _id: 'cat_6', name: 'Career & Growth', slug: 'career-growth', description: 'Engineering leadership, interview prep, and high-impact habits.', color: '#06b6d4', icon: 'TrendingUp' },
  ];

  const blogs = [
    {
      _id: 'b_1',
      title: 'Building Enterprise MERN Stack Applications in 2025: Patterns and Anti-Patterns',
      slug: 'building-enterprise-mern-stack-applications-2025',
      coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
      author: 'u_elena',
      category: 'Web Development',
      tags: ['MERN', 'React', 'Node.js', 'Architecture', 'MongoDB'],
      status: 'published',
      isFeatured: true,
      views: 8420,
      likesCount: 142,
      commentsCount: 3,
      readingTime: 5,
      createdAt: hoursAgo(6),
      shortDescription: 'Discover battle-tested architectural guidelines for scaling Express backends, structuring clean React state, and optimizing MongoDB schemas.',
      content: `## The Modern State of Full-Stack JavaScript

The JavaScript ecosystem in 2025 has matured tremendously. The MERN stack (MongoDB, Express, React, Node.js) remains one of the most versatile combinations for rapid product shipping. However, moving from hobby projects to scalable enterprise applications requires deliberate architectural discipline.

### 1. Unified Layered Architecture

A common pitfall in Express.js is bloating controller files with raw database queries, schema validation, and third-party API orchestration. Instead, enforce a clean three-layer boundary:

\`\`\`javascript
// Controller -> Handles HTTP Transport & DTOs
export const getBlog = async (req, res, next) => {
  const blog = await blogService.getBlogBySlug(req.params.slug, req.user);
  res.json({ success: true, blog });
};
\`\`\`

### 2. Real-Time Interactions with Socket.io

Adding bidirectional WebSocket connections turns static reading into collaborative community engagement. By grouping sockets into discrete rooms (such as \`blog_<id>\`), notifications and live nested comments can be delivered instantly without polling server endpoints.

> "True real-time communication bridges the gap between passive readers and active contributors."

### 3. Database Indexing Strategy

Never deploy a production MongoDB collection without compound indexes on your most frequent query pairs:

\`\`\`javascript
// Compound index for fast feeds filtered by category and sorted by creation
blogSchema.index({ category: 1, createdAt: -1 });
\`\`\`

Adopt these practices early, and your application will effortlessly scale from dozens of users to hundreds of thousands!`,
    },
    {
      _id: 'b_2',
      title: 'Architecting Real-Time Microservices with Node.js and Socket.io',
      slug: 'architecting-real-time-microservices-node-socketio',
      coverImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80',
      author: 'u_elena',
      category: 'Cloud & DevOps',
      tags: ['Socket.io', 'Node.js', 'Microservices', 'RealTime'],
      status: 'published',
      isFeatured: true,
      views: 6150,
      likesCount: 98,
      commentsCount: 2,
      readingTime: 4,
      createdAt: daysAgo(1),
      shortDescription: 'A deep dive into horizontally scaling WebSocket servers with Redis adapters, heartbeat mechanisms, and cluster setups.',
      content: `## Scalable WebSocket Architecture

When thousands of users simultaneously connect to your application, standard single-process Socket.io instances quickly run out of memory.

### Overcoming Process Isolation with Redis Adapters

By attaching a Redis pub/sub adapter to Socket.io, multiple Node.js worker instances can broadcast messages across completely separate physical hosts.

\`\`\`javascript
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

const pubClient = createClient({ url: 'redis://localhost:6379' });
const subClient = pubClient.duplicate();

await Promise.all([pubClient.connect(), subClient.connect()]);
io.adapter(createAdapter(pubClient, subClient));
\`\`\`

### Key Takeaways

1. **Heartbeat Tuning**: Set realistic pingInterval and pingTimeout values to gracefully handle flaky mobile network connections.
2. **Channel Namespacing**: Use explicit room prefixes like \`user_\` and \`blog_\` to prevent accidental data leaks.`,
    },
    {
      _id: 'b_3',
      title: 'Crafting Divine Interfaces: Modern UI/UX with Tailwind CSS and Framer Motion',
      slug: 'crafting-divine-interfaces-tailwind-framer-motion',
      coverImage: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80',
      author: 'u_marcus',
      category: 'UI/UX Design',
      tags: ['TailwindCSS', 'UI/UX', 'DesignSystems', 'Frontend'],
      status: 'published',
      isFeatured: true,
      views: 7890,
      likesCount: 165,
      commentsCount: 1,
      readingTime: 4,
      createdAt: daysAgo(2),
      shortDescription: 'How subtle micro-interactions, curated color palettes, and glassmorphic depth transform average websites into award-winning digital experiences.',
      content: `## Beyond Generic Styling

First impressions in web applications are formed in less than 50 milliseconds. A sterile, utilitarian interface communicates that the software is disposable, while an interface crafted with visual depth, tactile feedback, and purposeful typography evokes trust.

### 1. The Power of Glassmorphism and Layered Shadows

Modern dark interfaces excel when layering subtle translucent backgrounds over vibrant ambient color bursts:

\`\`\`css
.glass-panel {
  background: rgba(15, 23, 42, 0.75);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}
\`\`\`

### 2. Fluid Typography Scales

Rather than hardcoded font sizes, adopt fluid clamp calculations:
- Title sizes scale smoothly between mobile viewports and 4K displays.
- Visual hierarchy remains crisp without jarring breakpoint jumps.

Keep pushing the boundaries of what frontends can feel like!`,
    },
    {
      _id: 'b_4',
      title: 'Demystifying Generative AI: From Transformers to Production Agents',
      slug: 'demystifying-generative-ai-transformers-production-agents',
      coverImage: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=1200&q=80',
      author: 'u_elena',
      category: 'AI & Machine Learning',
      tags: ['AI', 'GenerativeAI', 'LLM', 'MachineLearning', 'Python'],
      status: 'published',
      isFeatured: false,
      views: 9420,
      likesCount: 210,
      commentsCount: 0,
      readingTime: 4,
      createdAt: daysAgo(3),
      shortDescription: 'A practical engineer’s guide to understanding attention mechanisms, prompt engineering, RAG pipelines, and autonomous agent loops.',
      content: `## The Agentic Era

Generative models have transitioned from amusing chat toys into core enterprise automation engines.

### The Core Loop of an Agentic System

An autonomous agent isn't merely a prompt sent to an LLM; it is an iterative loop of:
1. **Observation**: Gathering user intent, system state, and environment logs.
2. **Reasoning & Planning**: Synthesizing goals into discrete tool actions.
3. **Execution**: Running commands, querying APIs, or editing files.
4. **Self-Reflection & Error Correction**: Evaluating outputs and adapting dynamically.

The future of software is not just writing code manually, but architecting the systems that pair seamlessly with intelligent assistants.`,
    },
    {
      _id: 'b_5',
      title: 'Mastering Full-Stack Authentication: JWT, Refresh Tokens, and RBAC',
      slug: 'mastering-fullstack-authentication-jwt-rbac',
      coverImage: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=1200&q=80',
      author: 'u_marcus',
      category: 'Technology',
      tags: ['Security', 'JWT', 'Node.js', 'Auth', 'BestPractices'],
      status: 'published',
      isFeatured: false,
      views: 5320,
      likesCount: 88,
      commentsCount: 0,
      readingTime: 4,
      createdAt: daysAgo(5),
      shortDescription: 'A complete security blueprint for role-based access control, cryptographic signature validation, and protecting Express routes.',
      content: `## Securing Modern Web Applications

Authentication is one of those features where a single mistake can lead to catastrophic data leaks.

### Role-Based Access Control (RBAC) Done Right

Enforcing permissions at the router layer keeps endpoints clean:

\`\`\`javascript
export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    next();
  };
};
\`\`\`

Always store passwords with high-cost salt rounds in Bcrypt and sign tokens with strong 256-bit secrets.`,
    },
    {
      _id: 'b_6',
      title: 'How to Build a Standout Software Engineering Portfolio in 2025',
      slug: 'how-to-build-standout-software-engineering-portfolio',
      coverImage: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80',
      author: 'u_admin',
      category: 'Career & Growth',
      tags: ['Career', 'Portfolio', 'Resume', 'Hiring'],
      status: 'published',
      isFeatured: false,
      views: 4210,
      likesCount: 112,
      commentsCount: 0,
      readingTime: 3,
      createdAt: daysAgo(7),
      shortDescription: 'Hiring managers are tired of identical todo apps. Here is how to build end-to-end full-stack projects that guarantee interview callbacks.',
      content: `## What Truly Impresses Senior Interviewers

Most portfolios feature generic tutorial clones: a calculator, a weather widget, or a basic todo list. To stand out among thousands of applicants, your portfolio projects must demonstrate:

1. **Role-Based Access Control (RBAC)**: Distinct experiences for Readers, Authors, and Admins.
2. **Real-Time Capabilities**: Socket.io or WebSockets for live notifications and chat/comments.
3. **Data Polish & Seed Resilience**: Seed data that makes the platform look vibrant on first visit.
4. **Rich Content Editing & AI Features**: Going beyond basic textareas with rich text formatting and smart AI suggestions.

Projects like BlogSphere showcase full-stack mastery from database to CSS polish!`,
    },
  ];

  const comments = [
    {
      _id: 'c_1',
      blog: 'b_1',
      user: 'u_reader',
      parentComment: null,
      content: 'This breakdown of layered architecture is spot on! We had so much controller bloat until we decoupled our service layer.',
      likes: ['u_elena'],
      isEdited: false,
      createdAt: hoursAgo(5),
    },
    {
      _id: 'c_2',
      blog: 'b_1',
      user: 'u_elena',
      parentComment: 'c_1',
      content: 'Thanks Sophia! Decoupling early saves countless hours when testing and refactoring down the road.',
      likes: ['u_reader', 'u_marcus'],
      isEdited: false,
      createdAt: hoursAgo(4),
    },
    {
      _id: 'c_3',
      blog: 'b_1',
      user: 'u_marcus',
      parentComment: 'c_2',
      content: 'Completely agree! Especially when writing unit tests for your business logic.',
      likes: [],
      isEdited: false,
      createdAt: hoursAgo(3),
    },
    {
      _id: 'c_4',
      blog: 'b_2',
      user: 'u_reader',
      parentComment: null,
      content: 'Socket.io rooms are so intuitive once you get past the initial setup. Great article Elena!',
      likes: [],
      isEdited: false,
      createdAt: hoursAgo(12),
    },
    {
      _id: 'c_5',
      blog: 'b_2',
      user: 'u_elena',
      parentComment: 'c_4',
      content: 'Glad you found it helpful Sophia! Watch out for reconnection storms on mobile devices.',
      likes: [],
      isEdited: false,
      createdAt: hoursAgo(10),
    },
    {
      _id: 'c_6',
      blog: 'b_3',
      user: 'u_reader',
      parentComment: null,
      content: 'The glassmorphic visual aesthetic on BlogSphere is stunning Marcus!',
      likes: ['u_marcus'],
      isEdited: false,
      createdAt: daysAgo(1),
    },
  ];

  const likes = [
    { user: 'u_reader', blog: 'b_1' },
    { user: 'u_marcus', blog: 'b_1' },
    { user: 'u_admin', blog: 'b_1' },
    { user: 'u_reader', blog: 'b_2' },
    { user: 'u_reader', blog: 'b_3' },
  ];

  const bookmarks = [
    { _id: 'bm_1', user: 'u_reader', blog: 'b_1', readLater: true, createdAt: hoursAgo(5) },
    { _id: 'bm_2', user: 'u_reader', blog: 'b_3', readLater: true, createdAt: daysAgo(1) },
    { _id: 'bm_3', user: 'u_admin', blog: 'b_2', readLater: false, createdAt: daysAgo(1) },
  ];

  const follows = [
    { follower: 'u_reader', following: 'u_elena' },
    { follower: 'u_reader', following: 'u_marcus' },
    { follower: 'u_marcus', following: 'u_elena' },
  ];

  const notifications = [
    {
      _id: 'n_1',
      recipient: 'u_elena',
      sender: 'u_reader',
      type: 'like',
      message: 'Sophia Miller liked your blog "Building Enterprise MERN Stack Applications in 2025"',
      blog: 'b_1',
      isRead: false,
      createdAt: hoursAgo(5),
    },
    {
      _id: 'n_2',
      recipient: 'u_elena',
      sender: 'u_reader',
      type: 'comment',
      message: 'Sophia Miller commented on "Building Enterprise MERN Stack Applications in 2025"',
      blog: 'b_1',
      isRead: false,
      createdAt: hoursAgo(4),
    },
    {
      _id: 'n_3',
      recipient: 'u_elena',
      sender: 'u_reader',
      type: 'follow',
      message: 'Sophia Miller started following you',
      blog: null,
      isRead: true,
      createdAt: daysAgo(1),
    },
    {
      _id: 'n_4',
      recipient: 'u_elena',
      sender: 'u_admin',
      type: 'milestone',
      message: 'Congratulations! Your blog reached over 8,000 views!',
      blog: 'b_1',
      isRead: false,
      createdAt: hoursAgo(2),
    },
  ];

  const reports = [
    {
      _id: 'r_1',
      blog: 'b_5',
      reporter: 'u_reader',
      reason: 'Other',
      details: 'Spelling typo spotted in code block section 2.',
      status: 'pending',
      createdAt: daysAgo(1),
    },
  ];

  return { users, categories, blogs, comments, likes, bookmarks, follows, notifications, reports };
};

const loadDB = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    // Fallback to fresh seed if storage is corrupted
  }
  const initial = buildInitialDatabase();
  saveDB(initial);
  return initial;
};

const saveDB = (db) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (e) {
    // Ignore quota errors
  }
};

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  username: user.username,
  email: user.email,
  avatar: user.avatar,
  bio: user.bio,
  role: user.role,
  isBanned: !!user.isBanned,
  createdAt: user.createdAt,
});

const populateAuthor = (db, authorId) => {
  const user = db.users.find((u) => u._id === authorId);
  if (!user) return { _id: authorId, name: 'Anonymous Writer', username: 'author', avatar: '' };
  return {
    _id: user._id,
    name: user.name,
    username: user.username,
    avatar: user.avatar,
    bio: user.bio,
    role: user.role,
  };
};

const populateBlog = (db, blog) => ({
  ...blog,
  author: populateAuthor(db, blog.author),
});

const parseBody = (data) => {
  if (!data) return {};
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  return data;
};

const getCurrentUser = (db, config) => {
  const authHeader = config?.headers?.Authorization || config?.headers?.authorization || '';
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : localStorage.getItem('blogsphere_token');
  if (!token || !token.startsWith('demo_token_')) return null;
  const userId = token.replace('demo_token_', '');
  return db.users.find((u) => u._id === userId) || null;
};

const extractPathAndQuery = (config) => {
  const rawUrl = config.url || '/';
  const cleanUrl = rawUrl.replace(/^https?:\/\/[^/]+/, '').replace(/^\/api(?=\/|$)/, '') || '/';
  const [pathname, searchStr] = cleanUrl.split('?');
  const searchParams = new URLSearchParams(searchStr || '');

  if (config.params && typeof config.params === 'object') {
    Object.entries(config.params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        searchParams.set(key, String(val));
      }
    });
  }

  return {
    method: (config.method || 'get').toLowerCase(),
    pathname: pathname.startsWith('/') ? pathname : `/${pathname}`,
    query: searchParams,
  };
};

const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });

export const handleDemoRequest = async (config) => {
  const db = loadDB();
  const { method, pathname, query } = extractPathAndQuery(config);
  const body = parseBody(config.data);
  const currentUser = getCurrentUser(db, config);

  // ---------------- HEALTH ----------------
  if (method === 'get' && pathname === '/health') {
    return createSuccess({
      status: 'online',
      mode: 'standalone-demo',
      timestamp: new Date().toISOString(),
      service: 'BlogSphere Demo Engine',
    }, config);
  }

  // ---------------- AUTH ----------------
  if (method === 'post' && pathname === '/auth/login') {
    const email = String(body.email || '').toLowerCase().trim();
    const password = String(body.password || '');
    if (!email || !password) {
      throw createError(400, 'Please provide email and password', config);
    }
    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user || user.password !== password) {
      throw createError(401, 'Invalid email or password', config);
    }
    if (user.isBanned) {
      throw createError(403, 'Your account has been suspended by administration.', config);
    }
    return createSuccess({
      success: true,
      token: `demo_token_${user._id}`,
      user: sanitizeUser(user),
    }, config);
  }

  if (method === 'post' && pathname === '/auth/register') {
    const { name, username, email, password, avatar, bio, role } = body;
    if (!name || !username || !email || !password) {
      throw createError(400, 'Please provide all required fields', config);
    }
    const lowerEmail = email.toLowerCase().trim();
    const lowerUsername = username.toLowerCase().trim();
    const existing = db.users.find(
      (u) => u.email.toLowerCase() === lowerEmail || u.username.toLowerCase() === lowerUsername
    );
    if (existing) {
      throw createError(
        400,
        existing.email.toLowerCase() === lowerEmail ? 'Email already registered' : 'Username already taken',
        config
      );
    }
    const newUser = {
      _id: `u_${Date.now()}`,
      name: name.trim(),
      username: lowerUsername,
      email: lowerEmail,
      password,
      avatar: avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      bio: bio || 'New BlogSphere member',
      role: role && ['reader', 'author'].includes(role) ? role : 'reader',
      isBanned: false,
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    saveDB(db);
    return createSuccess({
      success: true,
      token: `demo_token_${newUser._id}`,
      user: sanitizeUser(newUser),
    }, config, 201);
  }

  if (method === 'post' && pathname === '/auth/google') {
    const email = String(body.email || '').toLowerCase().trim();
    if (!email) {
      throw createError(400, 'Google authentication requires email', config);
    }
    let user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user) {
      const base = (body.name || email.split('@')[0]).replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'user';
      user = {
        _id: `u_${Date.now()}`,
        name: body.name || 'Google User',
        username: `${base}${Math.floor(1000 + Math.random() * 9000)}`,
        email,
        password: `oauth_${Date.now()}`,
        avatar: body.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        bio: 'Joined via Google',
        role: 'reader',
        isBanned: false,
        createdAt: new Date().toISOString(),
      };
      db.users.push(user);
      saveDB(db);
    }
    if (user.isBanned) {
      throw createError(403, 'Your account has been suspended by administration.', config);
    }
    return createSuccess({
      success: true,
      token: `demo_token_${user._id}`,
      user: sanitizeUser(user),
    }, config);
  }

  if (method === 'get' && pathname === '/auth/me') {
    if (!currentUser) throw createError(401, 'Not authorized', config);
    return createSuccess({ success: true, user: sanitizeUser(currentUser) }, config);
  }

  // ---------------- AI ASSISTANT ----------------
  if (method === 'post' && pathname === '/ai/summarize') {
    const { content } = body;
    if (!content) throw createError(400, 'Content is required to generate a summary', config);
    const cleanText = String(content).replace(/<[^>]*>/g, '').replace(/[#*`_~\[\]]/g, '').trim();
    const sentences = cleanText.split(/(?<=[.?!])\s+/).map((s) => s.trim()).filter((s) => s.length > 20);
    let summary = '';
    if (sentences.length <= 3) {
      summary = sentences.join(' ') || cleanText;
    } else {
      const first = sentences[0];
      const middle = sentences[Math.floor(sentences.length / 2)];
      const last = sentences[sentences.length - 1];
      summary = `${first} ${middle} In conclusion, ${last.toLowerCase().startsWith('in conclusion') ? last.slice(13) : last}`;
    }
    if (summary.length > 320) summary = `${summary.substring(0, 317)}...`;
    return createSuccess({ success: true, summary }, config);
  }

  if (method === 'post' && pathname === '/ai/suggest-tags') {
    const combined = `${body.title || ''} ${body.category || ''} ${body.content || ''}`.toLowerCase();
    const vocab = [
      'React', 'JavaScript', 'Node.js', 'MongoDB', 'Express', 'TailwindCSS',
      'WebDev', 'TypeScript', 'Next.js', 'FullStack', 'Frontend', 'Backend',
      'Architecture', 'Performance', 'Security', 'DevOps', 'Cloud', 'API',
      'Design', 'UI/UX', 'Productivity', 'Career', 'AI', 'MachineLearning',
      'Python', 'CleanCode', 'Database', 'Docker', 'Microservices',
    ];
    const matched = new Set();
    vocab.forEach((kw) => {
      if (combined.includes(kw.toLowerCase())) matched.add(kw);
    });
    if (body.category) matched.add(body.category);
    if (matched.size < 3) {
      ['WebDev', 'TechTrends', 'Programming'].forEach((t) => matched.add(t));
    }
    return createSuccess({ success: true, tags: Array.from(matched).slice(0, 6) }, config);
  }

  if (method === 'post' && pathname === '/ai/suggest-titles') {
    const baseTopic = String(body.topic || body.category || 'Modern Web Development').trim();
    return createSuccess({
      success: true,
      titles: [
        `The Complete Guide to ${baseTopic} in 2025`,
        `Why Every Developer Needs to Master ${baseTopic}`,
        `10 Game-Changing Lessons Learned from ${baseTopic}`,
        `Demystifying ${baseTopic}: From Zero to Production`,
        `How ${baseTopic} is Transforming the Tech Landscape`,
      ],
    }, config);
  }

  // ---------------- UPLOAD ----------------
  if (method === 'post' && pathname === '/upload') {
    if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
      const file = config.data.get('image');
      if (file && typeof File !== 'undefined' && file instanceof File) {
        const dataUrl = await readFileAsDataUrl(file);
        return createSuccess({ success: true, url: dataUrl }, config);
      }
    }
    throw createError(400, 'Please select an image file to upload', config);
  }

  // ---------------- BLOGS ----------------
  if (method === 'get' && pathname === '/blogs/trending') {
    const trending = db.blogs
      .filter((b) => b.status === 'published')
      .sort((a, b) => (b.views || 0) - (a.views || 0) || (b.likesCount || 0) - (a.likesCount || 0))
      .slice(0, 6)
      .map((b) => populateBlog(db, b));
    return createSuccess({ success: true, count: trending.length, blogs: trending }, config);
  }

  if (method === 'get' && pathname === '/blogs') {
    const page = parseInt(query.get('page'), 10) || 1;
    const limit = parseInt(query.get('limit'), 10) || 9;
    const category = query.get('category') || '';
    const search = query.get('search') || '';
    const tag = query.get('tag') || '';
    const authorUsername = query.get('author') || '';
    const sort = query.get('sort') || 'latest';

    let items = db.blogs.filter((b) => b.status === 'published');

    if (category && category !== 'All') {
      const catLower = category.toLowerCase();
      items = items.filter((b) => (b.category || '').toLowerCase() === catLower);
    }
    if (tag) {
      const tagLower = tag.toLowerCase();
      items = items.filter((b) => (b.tags || []).some((t) => t.toLowerCase().includes(tagLower)));
    }
    if (authorUsername) {
      const authorUser = db.users.find((u) => u.username.toLowerCase() === authorUsername.toLowerCase());
      if (authorUser) {
        items = items.filter((b) => b.author === authorUser._id);
      }
    }
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(
        (b) =>
          (b.title || '').toLowerCase().includes(q) ||
          (b.shortDescription || '').toLowerCase().includes(q) ||
          (b.category || '').toLowerCase().includes(q) ||
          (b.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    }

    items = [...items].sort((a, b) => {
      if (sort === 'most_viewed') return (b.views || 0) - (a.views || 0);
      if (sort === 'most_liked') return (b.likesCount || 0) - (a.likesCount || 0);
      if (sort === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    const total = items.length;
    const start = (page - 1) * limit;
    const paged = items.slice(start, start + limit).map((b) => populateBlog(db, b));

    return createSuccess({
      success: true,
      count: paged.length,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      currentPage: page,
      blogs: paged,
    }, config);
  }

  if (method === 'post' && pathname === '/blogs') {
    if (!currentUser) throw createError(401, 'Not authorized', config);
    if (!['author', 'admin'].includes(currentUser.role)) {
      throw createError(403, 'Author or Admin role required', config);
    }
    const { title, coverImage, content, category, tags, status, shortDescription } = body;
    if (!title || !content) throw createError(400, 'Title and content are required', config);

    const id = `b_${Date.now()}`;
    const baseSlug = slugifyText(title) || id;
    const slugExists = db.blogs.some((b) => b.slug === baseSlug);
    const newBlog = {
      _id: id,
      title: title.trim(),
      slug: slugExists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug,
      coverImage: coverImage || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
      author: currentUser._id,
      category: category || 'Technology',
      tags: Array.isArray(tags) ? tags : tags ? String(tags).split(',').map((t) => t.trim()).filter(Boolean) : ['General'],
      status: status || 'published',
      isFeatured: false,
      views: 1,
      likesCount: 0,
      commentsCount: 0,
      readingTime: estimateReadingTime(content),
      shortDescription: shortDescription || '',
      content,
      createdAt: new Date().toISOString(),
    };
    db.blogs.unshift(newBlog);
    saveDB(db);
    return createSuccess({ success: true, blog: populateBlog(db, newBlog) }, config, 201);
  }

  let match = pathname.match(/^\/blogs\/([^/]+)\/related$/);
  if (method === 'get' && match) {
    const blog = db.blogs.find((b) => b._id === match[1] || b.slug === match[1]);
    if (!blog) throw createError(404, 'Blog not found', config);
    const related = db.blogs
      .filter((b) => b._id !== blog._id && b.category === blog.category && b.status === 'published')
      .sort((a, b) => (b.views || 0) - (a.views || 0))
      .slice(0, 3)
      .map((b) => populateBlog(db, b));
    return createSuccess({ success: true, blogs: related }, config);
  }

  match = pathname.match(/^\/blogs\/([^/]+)\/like$/);
  if (method === 'post' && match) {
    if (!currentUser) throw createError(401, 'Not authorized', config);
    const blog = db.blogs.find((b) => b._id === match[1]);
    if (!blog) throw createError(404, 'Blog not found', config);
    const existingIdx = db.likes.findIndex((l) => l.user === currentUser._id && l.blog === blog._id);
    let isLiked = false;
    if (existingIdx !== -1) {
      db.likes.splice(existingIdx, 1);
      blog.likesCount = Math.max(0, (blog.likesCount || 0) - 1);
    } else {
      db.likes.push({ user: currentUser._id, blog: blog._id });
      blog.likesCount = (blog.likesCount || 0) + 1;
      isLiked = true;
      if (blog.author !== currentUser._id) {
        db.notifications.unshift({
          _id: `n_${Date.now()}`,
          recipient: blog.author,
          sender: currentUser._id,
          type: 'like',
          message: `${currentUser.name} liked your blog "${blog.title}"`,
          blog: blog._id,
          isRead: false,
          createdAt: new Date().toISOString(),
        });
      }
    }
    saveDB(db);
    return createSuccess({ success: true, isLiked, likesCount: blog.likesCount }, config);
  }

  match = pathname.match(/^\/blogs\/([^/]+)\/bookmark$/);
  if (method === 'post' && match) {
    if (!currentUser) throw createError(401, 'Not authorized', config);
    const blog = db.blogs.find((b) => b._id === match[1]);
    if (!blog) throw createError(404, 'Blog not found', config);
    const existingIdx = db.bookmarks.findIndex((bm) => bm.user === currentUser._id && bm.blog === blog._id);
    let isBookmarked = false;
    if (existingIdx !== -1) {
      db.bookmarks.splice(existingIdx, 1);
    } else {
      db.bookmarks.unshift({
        _id: `bm_${Date.now()}`,
        user: currentUser._id,
        blog: blog._id,
        readLater: true,
        createdAt: new Date().toISOString(),
      });
      isBookmarked = true;
    }
    saveDB(db);
    return createSuccess({
      success: true,
      isBookmarked,
      message: isBookmarked ? 'Blog bookmarked' : 'Bookmark removed',
    }, config);
  }

  match = pathname.match(/^\/blogs\/([^/]+)\/report$/);
  if (method === 'post' && match) {
    if (!currentUser) throw createError(401, 'Please sign in to report content', config);
    const blog = db.blogs.find((b) => b._id === match[1]);
    if (!blog) throw createError(404, 'Blog not found', config);
    const report = {
      _id: `r_${Date.now()}`,
      blog: blog._id,
      reporter: currentUser._id,
      reason: body.reason || 'Other',
      details: body.details || '',
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    db.reports.unshift(report);
    saveDB(db);
    return createSuccess({ success: true, message: 'Report submitted successfully', report }, config, 201);
  }

  match = pathname.match(/^\/blogs\/([^/]+)$/);
  if (match) {
    const identifier = match[1];
    if (method === 'get') {
      const blog = db.blogs.find((b) => b.slug === identifier || b._id === identifier);
      if (!blog) throw createError(404, 'Blog not found', config);
      blog.views = (blog.views || 0) + 1;
      saveDB(db);
      const isLiked = currentUser
        ? db.likes.some((l) => l.user === currentUser._id && l.blog === blog._id)
        : false;
      const isBookmarked = currentUser
        ? db.bookmarks.some((bm) => bm.user === currentUser._id && bm.blog === blog._id)
        : false;
      return createSuccess({
        success: true,
        blog: populateBlog(db, blog),
        isLiked,
        isBookmarked,
      }, config);
    }

    if (method === 'put') {
      if (!currentUser) throw createError(401, 'Not authorized', config);
      const blog = db.blogs.find((b) => b._id === identifier);
      if (!blog) throw createError(404, 'Blog not found', config);
      if (blog.author !== currentUser._id && currentUser.role !== 'admin') {
        throw createError(403, 'Not authorized to update this blog', config);
      }
      if (body.title) blog.title = body.title;
      if (body.coverImage) blog.coverImage = body.coverImage;
      if (body.content) {
        blog.content = body.content;
        blog.readingTime = estimateReadingTime(body.content);
      }
      if (body.category) blog.category = body.category;
      if (body.tags) {
        blog.tags = Array.isArray(body.tags)
          ? body.tags
          : String(body.tags).split(',').map((t) => t.trim()).filter(Boolean);
      }
      if (body.status) blog.status = body.status;
      if (body.shortDescription !== undefined) blog.shortDescription = body.shortDescription;
      saveDB(db);
      return createSuccess({ success: true, blog: populateBlog(db, blog) }, config);
    }

    if (method === 'delete') {
      if (!currentUser) throw createError(401, 'Not authorized', config);
      const idx = db.blogs.findIndex((b) => b._id === identifier);
      if (idx === -1) throw createError(404, 'Blog not found', config);
      const blog = db.blogs[idx];
      if (blog.author !== currentUser._id && currentUser.role !== 'admin') {
        throw createError(403, 'Not authorized to delete this blog', config);
      }
      db.blogs.splice(idx, 1);
      db.comments = db.comments.filter((c) => c.blog !== blog._id);
      db.likes = db.likes.filter((l) => l.blog !== blog._id);
      db.bookmarks = db.bookmarks.filter((bm) => bm.blog !== blog._id);
      db.notifications = db.notifications.filter((n) => n.blog !== blog._id);
      db.reports = db.reports.filter((r) => r.blog !== blog._id);
      saveDB(db);
      return createSuccess({ success: true, message: 'Blog deleted successfully' }, config);
    }
  }

  // ---------------- COMMENTS ----------------
  match = pathname.match(/^\/comments\/blog\/([^/]+)$/);
  if (method === 'get' && match) {
    const blogComments = db.comments
      .filter((c) => c.blog === match[1])
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    const map = {};
    const nested = [];
    blogComments.forEach((c) => {
      map[c._id] = { ...c, user: populateAuthor(db, c.user), replies: [] };
    });
    blogComments.forEach((c) => {
      const node = map[c._id];
      if (c.parentComment && map[c.parentComment]) {
        map[c.parentComment].replies.push(node);
      } else {
        nested.push(node);
      }
    });
    return createSuccess({ success: true, count: blogComments.length, comments: nested }, config);
  }

  if (method === 'post' && pathname === '/comments') {
    if (!currentUser) throw createError(401, 'Not authorized', config);
    const { blogId, content, parentCommentId } = body;
    if (!blogId || !content || !String(content).trim()) {
      throw createError(400, 'Blog ID and comment content are required', config);
    }
    const blog = db.blogs.find((b) => b._id === blogId);
    if (!blog) throw createError(404, 'Blog not found', config);

    const newComment = {
      _id: `c_${Date.now()}`,
      blog: blogId,
      user: currentUser._id,
      parentComment: parentCommentId || null,
      content: String(content).trim(),
      likes: [],
      isEdited: false,
      createdAt: new Date().toISOString(),
    };
    db.comments.push(newComment);
    blog.commentsCount = (blog.commentsCount || 0) + 1;

    if (parentCommentId) {
      const parent = db.comments.find((c) => c._id === parentCommentId);
      if (parent && parent.user !== currentUser._id) {
        db.notifications.unshift({
          _id: `n_${Date.now()}`,
          recipient: parent.user,
          sender: currentUser._id,
          type: 'comment',
          message: `${currentUser.name} replied to your comment on "${blog.title}"`,
          blog: blog._id,
          isRead: false,
          createdAt: new Date().toISOString(),
        });
      }
    } else if (blog.author !== currentUser._id) {
      db.notifications.unshift({
        _id: `n_${Date.now()}`,
        recipient: blog.author,
        sender: currentUser._id,
        type: 'comment',
        message: `${currentUser.name} commented on your blog "${blog.title}"`,
        blog: blog._id,
        isRead: false,
        createdAt: new Date().toISOString(),
      });
    }

    saveDB(db);
    return createSuccess({
      success: true,
      comment: { ...newComment, user: populateAuthor(db, newComment.user), replies: [] },
    }, config, 201);
  }

  match = pathname.match(/^\/comments\/([^/]+)\/like$/);
  if (method === 'post' && match) {
    if (!currentUser) throw createError(401, 'Not authorized', config);
    const comment = db.comments.find((c) => c._id === match[1]);
    if (!comment) throw createError(404, 'Comment not found', config);
    comment.likes = comment.likes || [];
    const idx = comment.likes.indexOf(currentUser._id);
    let isLiked = false;
    if (idx !== -1) {
      comment.likes.splice(idx, 1);
    } else {
      comment.likes.push(currentUser._id);
      isLiked = true;
    }
    saveDB(db);
    return createSuccess({ success: true, isLiked, likesCount: comment.likes.length }, config);
  }

  match = pathname.match(/^\/comments\/([^/]+)$/);
  if (match) {
    if (!currentUser) throw createError(401, 'Not authorized', config);
    const comment = db.comments.find((c) => c._id === match[1]);
    if (!comment) throw createError(404, 'Comment not found', config);
    if (comment.user !== currentUser._id && currentUser.role !== 'admin') {
      throw createError(403, 'Not authorized', config);
    }
    if (method === 'put') {
      comment.content = String(body.content || '').trim();
      comment.isEdited = true;
      saveDB(db);
      return createSuccess({
        success: true,
        comment: { ...comment, user: populateAuthor(db, comment.user) },
      }, config);
    }
    if (method === 'delete') {
      const removedIds = new Set([comment._id]);
      let added = true;
      while (added) {
        added = false;
        db.comments.forEach((c) => {
          if (c.parentComment && removedIds.has(c.parentComment) && !removedIds.has(c._id)) {
            removedIds.add(c._id);
            added = true;
          }
        });
      }
      db.comments = db.comments.filter((c) => !removedIds.has(c._id));
      const blog = db.blogs.find((b) => b._id === comment.blog);
      if (blog) {
        blog.commentsCount = Math.max(0, (blog.commentsCount || 0) - removedIds.size);
      }
      saveDB(db);
      return createSuccess({ success: true, message: 'Comment deleted' }, config);
    }
  }

  // ---------------- USERS ----------------
  if (method === 'get' && pathname === '/users/me/bookmarks') {
    if (!currentUser) throw createError(401, 'Not authorized', config);
    const bookmarks = db.bookmarks
      .filter((bm) => bm.user === currentUser._id)
      .map((bm) => {
        const blog = db.blogs.find((b) => b._id === bm.blog);
        return blog ? { ...bm, blog: populateBlog(db, blog) } : null;
      })
      .filter(Boolean);
    return createSuccess({ success: true, count: bookmarks.length, bookmarks }, config);
  }

  if (method === 'get' && pathname === '/users/me/liked') {
    if (!currentUser) throw createError(401, 'Not authorized', config);
    const likes = db.likes
      .filter((l) => l.user === currentUser._id)
      .map((l, idx) => {
        const blog = db.blogs.find((b) => b._id === l.blog);
        return blog ? { _id: `like_${idx}`, ...l, blog: populateBlog(db, blog) } : null;
      })
      .filter(Boolean);
    return createSuccess({ success: true, count: likes.length, likes }, config);
  }

  if (method === 'get' && pathname === '/users/me/history') {
    if (!currentUser) throw createError(401, 'Not authorized', config);
    return createSuccess({ success: true, count: 0, history: [] }, config);
  }

  if (method === 'get' && pathname === '/users/author/dashboard') {
    if (!currentUser) throw createError(401, 'Not authorized', config);
    const authorBlogs = db.blogs.filter((b) => b.author === currentUser._id);
    const totalBlogs = authorBlogs.length;
    const totalViews = authorBlogs.reduce((acc, b) => acc + (b.views || 0), 0);
    const totalLikes = authorBlogs.reduce((acc, b) => acc + (b.likesCount || 0), 0);
    const totalComments = authorBlogs.reduce((acc, b) => acc + (b.commentsCount || 0), 0);
    const followersCount = db.follows.filter((f) => f.following === currentUser._id).length;

    const topBlogs = [...authorBlogs]
      .sort((a, b) => (b.views || 0) + (b.likesCount || 0) - ((a.views || 0) + (a.likesCount || 0)))
      .slice(0, 5);

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonthIndex = new Date().getMonth();
    const monthlyStats = [];
    for (let i = 5; i >= 0; i--) {
      const idx = (currentMonthIndex - i + 12) % 12;
      const factor = (6 - i) / 6;
      monthlyStats.push({
        month: months[idx],
        views: Math.max(12, Math.round(totalViews * 0.18 * factor + idx * 14)),
        likes: Math.max(3, Math.round(totalLikes * 0.16 * factor + idx * 4)),
      });
    }

    return createSuccess({
      success: true,
      stats: { totalBlogs, totalViews, totalLikes, followersCount, totalComments },
      topBlogs,
      monthlyStats,
    }, config);
  }

  match = pathname.match(/^\/users\/([^/]+)\/blogs$/);
  if (method === 'get' && match) {
    const user = db.users.find((u) => u.username.toLowerCase() === match[1].toLowerCase());
    if (!user) throw createError(404, 'Author not found', config);
    const status = query.get('status') === 'draft' ? 'draft' : 'published';
    if (status === 'draft' && (!currentUser || (currentUser._id !== user._id && currentUser.role !== 'admin'))) {
      throw createError(403, 'Cannot view drafts of another author', config);
    }
    const blogs = db.blogs
      .filter((b) => b.author === user._id && b.status === status)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((b) => populateBlog(db, b));
    return createSuccess({ success: true, count: blogs.length, blogs }, config);
  }

  match = pathname.match(/^\/users\/([^/]+)\/follow$/);
  if (method === 'post' && match) {
    if (!currentUser) throw createError(401, 'Not authorized', config);
    const target = db.users.find((u) => u._id === match[1]);
    if (!target) throw createError(404, 'User not found', config);
    if (target._id === currentUser._id) throw createError(400, 'You cannot follow yourself', config);

    const existingIdx = db.follows.findIndex(
      (f) => f.follower === currentUser._id && f.following === target._id
    );
    let isFollowing = false;
    if (existingIdx !== -1) {
      db.follows.splice(existingIdx, 1);
    } else {
      db.follows.push({ follower: currentUser._id, following: target._id });
      isFollowing = true;
      db.notifications.unshift({
        _id: `n_${Date.now()}`,
        recipient: target._id,
        sender: currentUser._id,
        type: 'follow',
        message: `${currentUser.name} started following you`,
        blog: null,
        isRead: false,
        createdAt: new Date().toISOString(),
      });
    }
    saveDB(db);
    const followersCount = db.follows.filter((f) => f.following === target._id).length;
    return createSuccess({
      success: true,
      isFollowing,
      followersCount,
      message: isFollowing ? 'Followed successfully' : 'Unfollowed successfully',
    }, config);
  }

  match = pathname.match(/^\/users\/([^/]+)$/);
  if (method === 'get' && match) {
    const user = db.users.find((u) => u.username.toLowerCase() === match[1].toLowerCase());
    if (!user) throw createError(404, 'Author not found', config);
    const followersCount = db.follows.filter((f) => f.following === user._id).length;
    const followingCount = db.follows.filter((f) => f.follower === user._id).length;
    const totalBlogs = db.blogs.filter((b) => b.author === user._id && b.status === 'published').length;
    const isFollowing = currentUser
      ? db.follows.some((f) => f.follower === currentUser._id && f.following === user._id)
      : false;
    return createSuccess({
      success: true,
      author: {
        ...sanitizeUser(user),
        followersCount,
        followingCount,
        totalBlogs,
        isFollowing,
      },
    }, config);
  }

  // ---------------- ADMIN ----------------
  if (method === 'get' && pathname === '/admin/categories') {
    const categories = [...db.categories].sort((a, b) => a.name.localeCompare(b.name));
    return createSuccess({ success: true, categories }, config);
  }

  if (method === 'post' && pathname === '/admin/categories') {
    if (!currentUser || currentUser.role !== 'admin') throw createError(403, 'Admin access required', config);
    if (!body.name) throw createError(400, 'Category name is required', config);
    const newCat = {
      _id: `cat_${Date.now()}`,
      name: body.name.trim(),
      slug: slugifyText(body.name),
      description: body.description || '',
      color: body.color || '#3b82f6',
      icon: body.icon || 'BookOpen',
    };
    db.categories.push(newCat);
    saveDB(db);
    return createSuccess({ success: true, category: newCat }, config, 201);
  }

  match = pathname.match(/^\/admin\/categories\/([^/]+)$/);
  if (method === 'delete' && match) {
    if (!currentUser || currentUser.role !== 'admin') throw createError(403, 'Admin access required', config);
    db.categories = db.categories.filter((c) => c._id !== match[1]);
    saveDB(db);
    return createSuccess({ success: true, message: 'Category deleted successfully' }, config);
  }

  if (method === 'get' && pathname === '/admin/stats') {
    if (!currentUser || currentUser.role !== 'admin') throw createError(403, 'Admin access required', config);
    const published = db.blogs.filter((b) => b.status === 'published');
    const countsByCat = {};
    published.forEach((b) => {
      countsByCat[b.category] = (countsByCat[b.category] || 0) + 1;
    });
    const categoryDistribution = Object.entries(countsByCat)
      .map(([_id, count]) => ({ _id, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    return createSuccess({
      success: true,
      stats: {
        usersCount: db.users.length,
        blogsCount: published.length,
        reportsCount: db.reports.filter((r) => r.status === 'pending').length,
        dailyActiveUsers: Math.max(18, Math.round(db.users.length * 0.72)),
        categoriesCount: db.categories.length,
        commentsCount: db.comments.length,
      },
      categoryDistribution,
    }, config);
  }

  if (method === 'get' && pathname === '/admin/users') {
    if (!currentUser || currentUser.role !== 'admin') throw createError(403, 'Admin access required', config);
    const role = query.get('role') || 'all';
    const search = (query.get('search') || '').toLowerCase();
    let users = [...db.users];
    if (role !== 'all') users = users.filter((u) => u.role === role);
    if (search) {
      users = users.filter(
        (u) =>
          u.name.toLowerCase().includes(search) ||
          u.email.toLowerCase().includes(search) ||
          u.username.toLowerCase().includes(search)
      );
    }
    return createSuccess({
      success: true,
      count: users.length,
      users: users.map(sanitizeUser),
    }, config);
  }

  match = pathname.match(/^\/admin\/users\/([^/]+)\/role$/);
  if (method === 'put' && match) {
    if (!currentUser || currentUser.role !== 'admin') throw createError(403, 'Admin access required', config);
    const user = db.users.find((u) => u._id === match[1]);
    if (!user) throw createError(404, 'User not found', config);
    if (!['reader', 'author', 'admin'].includes(body.role)) throw createError(400, 'Invalid role', config);
    user.role = body.role;
    saveDB(db);
    return createSuccess({ success: true, message: `User role updated to ${body.role}`, user: sanitizeUser(user) }, config);
  }

  match = pathname.match(/^\/admin\/users\/([^/]+)\/ban$/);
  if (method === 'put' && match) {
    if (!currentUser || currentUser.role !== 'admin') throw createError(403, 'Admin access required', config);
    const user = db.users.find((u) => u._id === match[1]);
    if (!user) throw createError(404, 'User not found', config);
    if (user.role === 'admin') throw createError(400, 'Cannot ban an admin user', config);
    user.isBanned = !user.isBanned;
    saveDB(db);
    return createSuccess({
      success: true,
      isBanned: user.isBanned,
      message: user.isBanned ? 'User has been banned' : 'User unbanned',
    }, config);
  }

  if (method === 'get' && pathname === '/admin/blogs') {
    if (!currentUser || currentUser.role !== 'admin') throw createError(403, 'Admin access required', config);
    const blogs = [...db.blogs]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((b) => populateBlog(db, b));
    return createSuccess({ success: true, count: blogs.length, blogs }, config);
  }

  match = pathname.match(/^\/admin\/blogs\/([^/]+)\/feature$/);
  if (method === 'put' && match) {
    if (!currentUser || currentUser.role !== 'admin') throw createError(403, 'Admin access required', config);
    const blog = db.blogs.find((b) => b._id === match[1]);
    if (!blog) throw createError(404, 'Blog not found', config);
    blog.isFeatured = !blog.isFeatured;
    saveDB(db);
    return createSuccess({
      success: true,
      isFeatured: blog.isFeatured,
      message: blog.isFeatured ? 'Blog marked as featured' : 'Blog removed from featured',
    }, config);
  }

  if (method === 'get' && pathname === '/admin/reports') {
    if (!currentUser || currentUser.role !== 'admin') throw createError(403, 'Admin access required', config);
    const reports = db.reports.map((r) => {
      const blog = db.blogs.find((b) => b._id === r.blog);
      const reporter = db.users.find((u) => u._id === r.reporter);
      return {
        ...r,
        blog: blog ? { _id: blog._id, title: blog.title, slug: blog.slug, coverImage: blog.coverImage } : null,
        reporter: reporter ? sanitizeUser(reporter) : null,
      };
    });
    return createSuccess({ success: true, count: reports.length, reports }, config);
  }

  match = pathname.match(/^\/admin\/reports\/([^/]+)$/);
  if (method === 'put' && match) {
    if (!currentUser || currentUser.role !== 'admin') throw createError(403, 'Admin access required', config);
    const report = db.reports.find((r) => r._id === match[1]);
    if (!report) throw createError(404, 'Report not found', config);
    report.status = body.status;
    saveDB(db);
    return createSuccess({ success: true, message: `Report marked as ${body.status}`, report }, config);
  }

  // ---------------- NOTIFICATIONS ----------------
  if (method === 'get' && pathname === '/notifications') {
    if (!currentUser) throw createError(401, 'Not authorized', config);
    const list = db.notifications
      .filter((n) => n.recipient === currentUser._id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((n) => {
        const sender = db.users.find((u) => u._id === n.sender);
        const blog = n.blog ? db.blogs.find((b) => b._id === n.blog) : null;
        return {
          ...n,
          sender: sender ? { _id: sender._id, name: sender.name, username: sender.username, avatar: sender.avatar } : null,
          blog: blog ? { _id: blog._id, title: blog.title, slug: blog.slug } : null,
        };
      });
    const unreadCount = list.filter((n) => !n.isRead).length;
    return createSuccess({ success: true, unreadCount, notifications: list }, config);
  }

  if (method === 'put' && pathname === '/notifications/read-all') {
    if (!currentUser) throw createError(401, 'Not authorized', config);
    db.notifications.forEach((n) => {
      if (n.recipient === currentUser._id) n.isRead = true;
    });
    saveDB(db);
    return createSuccess({ success: true, message: 'All notifications marked as read' }, config);
  }

  match = pathname.match(/^\/notifications\/([^/]+)\/read$/);
  if (method === 'put' && match) {
    if (!currentUser) throw createError(401, 'Not authorized', config);
    const notif = db.notifications.find((n) => n._id === match[1] && n.recipient === currentUser._id);
    if (!notif) throw createError(404, 'Notification not found', config);
    notif.isRead = true;
    saveDB(db);
    return createSuccess({ success: true, notification: notif }, config);
  }

  if (method === 'delete' && pathname === '/notifications') {
    if (!currentUser) throw createError(401, 'Not authorized', config);
    db.notifications = db.notifications.filter((n) => n.recipient !== currentUser._id);
    saveDB(db);
    return createSuccess({ success: true, message: 'Notifications cleared successfully' }, config);
  }

  throw createError(404, `Demo endpoint not found: ${method.toUpperCase()} ${pathname}`, config);
};

export default handleDemoRequest;
