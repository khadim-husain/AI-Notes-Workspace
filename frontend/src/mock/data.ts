import type { User, Note, Tag, Analytics, ActivityItem, DailyActivity, WeeklyStats, TagStats, Notification, AIMessage } from "@/types";
import { getTagColor } from "@/lib/utils";

// ============================================================
// TAGS
// ============================================================
export const MOCK_TAGS: Tag[] = [
  { id: "t1", name: "Work", color: getTagColor("Work"), count: 12 },
  { id: "t2", name: "Personal", color: getTagColor("Personal"), count: 8 },
  { id: "t3", name: "Research", color: getTagColor("Research"), count: 6 },
  { id: "t4", name: "Ideas", color: getTagColor("Ideas"), count: 15 },
  { id: "t5", name: "Project", color: getTagColor("Project"), count: 9 },
  { id: "t6", name: "Learning", color: getTagColor("Learning"), count: 7 },
  { id: "t7", name: "Meeting", color: getTagColor("Meeting"), count: 4 },
  { id: "t8", name: "Design", color: getTagColor("Design"), count: 5 },
];

// ============================================================
// USER
// ============================================================
export const MOCK_USER: User = {
  id: "u1",
  name: "Alex Johnson",
  email: "alex@peblo.ai",
  avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=Alex",
  role: "pro",
  plan: "pro",
  createdAt: "2024-01-15T08:00:00Z",
  preferences: {
    theme: "system",
    sidebarCollapsed: false,
    defaultView: "grid",
    aiEnabled: true,
    notificationsEnabled: true,
  },
};

// ============================================================
// NOTES
// ============================================================
export const MOCK_NOTES: Note[] = [
  {
    id: "n1",
    title: "Q4 Product Strategy & Roadmap",
    content: `# Q4 Product Strategy & Roadmap

## Executive Summary
Our Q4 strategy focuses on three core pillars: **AI-powered features**, **enterprise readiness**, and **mobile experience**.

## Key Initiatives

### 1. AI Integration
- Launch AI writing assistant
- Implement smart search with semantic understanding
- Add automated note summarization

### 2. Enterprise Features
- SSO & SAML integration
- Advanced permissions system
- Audit logs and compliance reports
- API access for integrations

### 3. Mobile Experience
- React Native app for iOS & Android
- Offline-first architecture
- Real-time sync improvements

## Timeline
| Month | Milestone |
|-------|-----------|
| October | AI features beta |
| November | Enterprise launch |
| December | Mobile beta |

## Success Metrics
- 40% increase in DAU
- 25% reduction in churn
- NPS score > 60`,
    excerpt: "Our Q4 strategy focuses on three core pillars: AI-powered features, enterprise readiness, and mobile experience.",
    tags: [MOCK_TAGS[0], MOCK_TAGS[4]],
    isPinned: true,
    isFavorite: true,
    status: "active",
    visibility: "private",
    wordCount: 142,
    readTime: 1,
    aiSummary: "Q4 product strategy focusing on AI features, enterprise readiness, and mobile experience with clear monthly milestones.",
    aiActionItems: [
      "Launch AI writing assistant by October",
      "Implement SSO & SAML integration",
      "Begin React Native app development",
      "Set up audit logs and compliance reports",
    ],
    userId: "u1",
    createdAt: "2024-10-01T09:00:00Z",
    updatedAt: "2024-10-15T14:30:00Z",
  },
  {
    id: "n2",
    title: "Machine Learning Study Notes",
    content: `# Machine Learning Study Notes

## Neural Networks Fundamentals

Neural networks are computational models inspired by biological neural networks. They consist of layers of interconnected nodes.

### Key Concepts

**Activation Functions**
- ReLU: f(x) = max(0, x)
- Sigmoid: f(x) = 1/(1 + e^(-x))
- Tanh: f(x) = (e^x - e^(-x))/(e^x + e^(-x))

**Backpropagation**
The algorithm for training neural networks by computing gradients of the loss function with respect to network weights.

**Gradient Descent**
\`\`\`python
def gradient_descent(X, y, lr=0.01, epochs=1000):
    weights = np.zeros(X.shape[1])
    for _ in range(epochs):
        predictions = X @ weights
        gradient = X.T @ (predictions - y) / len(y)
        weights -= lr * gradient
    return weights
\`\`\`

## Regularization Techniques
- L1 (Lasso): adds |w| penalty
- L2 (Ridge): adds w² penalty
- Dropout: randomly zeros neurons during training`,
    excerpt: "Neural networks are computational models inspired by biological neural networks. Key concepts: activation functions, backpropagation, gradient descent.",
    tags: [MOCK_TAGS[2], MOCK_TAGS[5]],
    isPinned: false,
    isFavorite: true,
    status: "active",
    visibility: "public",
    shareId: "share_ml_notes_xyz",
    shareUrl: "/share/share_ml_notes_xyz",
    wordCount: 178,
    readTime: 1,
    aiSummary: "Comprehensive ML study notes covering neural network fundamentals, activation functions, backpropagation, gradient descent, and regularization techniques.",
    aiActionItems: [
      "Practice implementing backpropagation from scratch",
      "Experiment with different activation functions",
      "Study regularization techniques in depth",
    ],
    userId: "u1",
    createdAt: "2024-09-20T10:00:00Z",
    updatedAt: "2024-10-12T16:45:00Z",
  },
  {
    id: "n3",
    title: "Team Standup — October 14",
    content: `# Team Standup — October 14

## Attendees
- Alex Johnson (PM)
- Sarah Chen (Engineering Lead)
- Marcus Williams (Design)
- Priya Patel (Backend)

## Updates

### Alex
- Finalized Q4 roadmap
- Synced with sales on enterprise requirements
- **Blocker**: Need design mockups for onboarding flow

### Sarah
- Completed API refactor (PR #234 ready for review)
- Started work on websocket performance improvements
- No blockers

### Marcus
- Delivered onboarding mockups ✅
- Working on mobile navigation patterns
- **Blocker**: Need copy for error states

### Priya
- Fixed critical auth bug (deployed to prod)
- Started database indexing optimization
- No blockers

## Action Items
- [ ] Alex to review onboarding mockups
- [ ] Sarah to merge PR #234 by EOD
- [ ] Marcus to send error state copy doc
- [ ] Priya to complete DB indexing by Friday`,
    excerpt: "Team standup notes with updates from Alex, Sarah, Marcus, and Priya. Key blockers and action items documented.",
    tags: [MOCK_TAGS[0], MOCK_TAGS[6]],
    isPinned: false,
    isFavorite: false,
    status: "active",
    visibility: "private",
    wordCount: 156,
    readTime: 1,
    userId: "u1",
    createdAt: "2024-10-14T09:30:00Z",
    updatedAt: "2024-10-14T10:00:00Z",
  },
  {
    id: "n4",
    title: "UI Design System Principles",
    content: `# UI Design System Principles

## Core Philosophy
Great design is invisible. Users should accomplish their goals without thinking about the interface.

## Typography Scale
- Display: 4.5rem / 72px
- H1: 3rem / 48px
- H2: 2.25rem / 36px
- H3: 1.875rem / 30px
- Body: 1rem / 16px
- Caption: 0.875rem / 14px

## Color System

### Semantic Colors
- **Primary**: Actions, links, focus states
- **Success**: Confirmations, completed states
- **Warning**: Alerts, caution states
- **Destructive**: Errors, delete actions

### Neutrals
Use a 10-step gray scale from white to near-black.

## Spacing System
Base unit: 4px
Scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128

## Component Principles
1. Consistent padding and sizing
2. Clear hover and active states
3. Accessible focus indicators
4. Responsive by default
5. Dark mode support from day one`,
    excerpt: "Core design system principles covering typography, colors, spacing, and component guidelines for consistent, accessible UI.",
    tags: [MOCK_TAGS[7], MOCK_TAGS[1]],
    isPinned: true,
    isFavorite: false,
    status: "active",
    visibility: "public",
    shareId: "share_design_abc",
    shareUrl: "/share/share_design_abc",
    wordCount: 165,
    readTime: 1,
    userId: "u1",
    createdAt: "2024-09-10T11:00:00Z",
    updatedAt: "2024-10-10T09:20:00Z",
  },
  {
    id: "n5",
    title: "Startup Ideas — Brainstorm",
    content: `# Startup Ideas — Brainstorm Session

## Problem Areas to Solve

### 1. Developer Productivity
- AI-powered code review that learns from your team's patterns
- Automated PR description generation
- Smart dependency update recommendations

### 2. Knowledge Management
- Personal knowledge graph with AI connections
- Meeting transcription with action item extraction
- Team wiki that writes itself from Slack/email

### 3. Health & Wellness
- Personalized nutrition AI based on biomarkers
- Stress tracking through typing patterns
- Sleep optimization assistant

### 4. Finance
- AI tax advisor for freelancers
- Subscription audit and cancellation helper
- Peer investment groups with AI analysis

## Evaluation Matrix
| Idea | Market Size | Feasibility | Passion |
|------|-------------|-------------|---------|
| Code review AI | ★★★★★ | ★★★ | ★★★★ |
| Knowledge graph | ★★★★ | ★★★★ | ★★★★★ |
| Nutrition AI | ★★★★ | ★★ | ★★★ |

## Next Steps
Validate top 2 ideas with 10 user interviews each.`,
    excerpt: "Brainstorm session covering startup ideas in developer productivity, knowledge management, health, and finance with evaluation matrix.",
    tags: [MOCK_TAGS[3], MOCK_TAGS[1]],
    isPinned: false,
    isFavorite: true,
    status: "active",
    visibility: "private",
    wordCount: 185,
    readTime: 1,
    aiSummary: "Brainstorming session with startup ideas across 4 domains. Knowledge graph AI and code review AI scored highest in evaluation.",
    aiActionItems: [
      "Schedule 10 user interviews for top 2 ideas",
      "Research competitive landscape for code review AI",
      "Create landing pages to test demand",
    ],
    userId: "u1",
    createdAt: "2024-10-05T20:00:00Z",
    updatedAt: "2024-10-13T22:15:00Z",
  },
  {
    id: "n6",
    title: "React Performance Optimization",
    content: `# React Performance Optimization

## Key Techniques

### 1. Memoization
\`\`\`tsx
const ExpensiveComponent = memo(({ data }) => {
  return <div>{/* render */}</div>;
});

const value = useMemo(() => computeExpensive(data), [data]);
const handler = useCallback(() => doSomething(id), [id]);
\`\`\`

### 2. Code Splitting
\`\`\`tsx
const HeavyPage = lazy(() => import('./HeavyPage'));

function App() {
  return (
    <Suspense fallback={<Spinner />}>
      <HeavyPage />
    </Suspense>
  );
}
\`\`\`

### 3. Virtual Scrolling
Use react-virtual or react-window for long lists. Renders only visible items, dramatically reducing DOM nodes.

### 4. State Colocation
Keep state as close to where it's used as possible. Avoid lifting state unnecessarily.

### 5. Bundle Analysis
\`\`\`bash
ANALYZE=true npm run build
\`\`\`

## Profiling Tips
- Use React DevTools Profiler
- Look for unnecessary re-renders
- Check for expensive calculations in render`,
    excerpt: "Comprehensive guide to React performance optimization: memoization, code splitting, virtual scrolling, state colocation, and bundle analysis.",
    tags: [MOCK_TAGS[5], MOCK_TAGS[2]],
    isPinned: false,
    isFavorite: false,
    status: "active",
    visibility: "private",
    wordCount: 162,
    readTime: 1,
    userId: "u1",
    createdAt: "2024-09-25T14:00:00Z",
    updatedAt: "2024-10-11T11:30:00Z",
  },
  {
    id: "n7",
    title: "Weekly Goals — Week 42",
    content: `# Weekly Goals — Week 42

## Focus Areas
- ✅ Finish product spec document
- ✅ Review 3 engineering PRs
- 🔄 Complete user research synthesis
- ⏳ Prepare investor update deck
- ⏳ 1:1s with direct reports

## Health & Wellbeing
- Exercise 4x this week
- Sleep by 11pm each night
- Meditate 10 minutes daily

## Learning
- Read 30 pages of "The Mom Test"
- Watch 2 talks from StrangeLoop conference

## Reflections
This week I want to be more intentional about deep work blocks. Block 2-hour focus sessions in the morning.

## End of Week Review
Will assess on Friday afternoon.`,
    excerpt: "Weekly goals covering work priorities, health habits, and learning objectives. Focus on intentional deep work blocks.",
    tags: [MOCK_TAGS[1], MOCK_TAGS[0]],
    isPinned: false,
    isFavorite: false,
    status: "active",
    visibility: "private",
    wordCount: 125,
    readTime: 1,
    userId: "u1",
    createdAt: "2024-10-14T07:00:00Z",
    updatedAt: "2024-10-14T07:30:00Z",
  },
  {
    id: "n8",
    title: "API Architecture — Microservices Patterns",
    content: `# API Architecture — Microservices Patterns

## When to Use Microservices
- Team size > 15 engineers
- Independent deployment requirements
- Different scaling needs per service
- Technology diversity needs

## Core Patterns

### 1. API Gateway
Single entry point for all clients. Handles auth, rate limiting, routing.

### 2. Event Sourcing
Store all changes as events. Rebuild state by replaying events. Great for audit trails.

### 3. CQRS
Command Query Responsibility Segregation. Separate read and write models.

### 4. Saga Pattern
Manage distributed transactions across services using choreography or orchestration.

## Communication Patterns
- **Sync**: REST, gRPC
- **Async**: Message queues (RabbitMQ, Kafka), Event Bus

## Service Mesh
Use Istio or Linkerd for:
- Service discovery
- Load balancing
- mTLS between services
- Observability

## Pitfalls to Avoid
- Distributed monolith
- Chatty services
- Shared databases
- Missing service contracts`,
    excerpt: "Comprehensive guide to microservices patterns: API Gateway, Event Sourcing, CQRS, Saga pattern with communication strategies.",
    tags: [MOCK_TAGS[0], MOCK_TAGS[2], MOCK_TAGS[5]],
    isPinned: false,
    isFavorite: false,
    status: "archived",
    visibility: "private",
    wordCount: 175,
    readTime: 1,
    userId: "u1",
    createdAt: "2024-08-20T09:00:00Z",
    updatedAt: "2024-09-05T14:00:00Z",
  },
];

// ============================================================
// ANALYTICS
// ============================================================
const generateDailyActivity = (): DailyActivity[] => {
  const days: DailyActivity[] = [];
  for (let i = 89; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    days.push({
      date: date.toISOString().split("T")[0],
      notesCreated: Math.floor(Math.random() * 4),
      notesEdited: Math.floor(Math.random() * 8),
      aiRequests: Math.floor(Math.random() * 6),
    });
  }
  return days;
};

const generateWeeklyStats = (): WeeklyStats[] => {
  return [
    { week: "Week 37", notes: 8, words: 3200, aiUsage: 15 },
    { week: "Week 38", notes: 12, words: 5100, aiUsage: 22 },
    { week: "Week 39", notes: 6, words: 2400, aiUsage: 11 },
    { week: "Week 40", notes: 15, words: 6800, aiUsage: 30 },
    { week: "Week 41", notes: 10, words: 4200, aiUsage: 18 },
    { week: "Week 42", notes: 18, words: 7500, aiUsage: 35 },
  ];
};

const TOP_TAGS: TagStats[] = [
  { tag: "Work", count: 12, percentage: 30, color: getTagColor("Work") },
  { tag: "Ideas", count: 15, percentage: 37.5, color: getTagColor("Ideas") },
  { tag: "Research", count: 6, percentage: 15, color: getTagColor("Research") },
  { tag: "Personal", count: 8, percentage: 20, color: getTagColor("Personal") },
  { tag: "Design", count: 5, percentage: 12.5, color: getTagColor("Design") },
];

export const MOCK_ACTIVITY: ActivityItem[] = [
  {
    id: "a1",
    type: "edited",
    noteTitle: "Q4 Product Strategy & Roadmap",
    noteId: "n1",
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    description: "Edited the note",
  },
  {
    id: "a2",
    type: "ai_used",
    noteTitle: "Machine Learning Study Notes",
    noteId: "n2",
    timestamp: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    description: "Generated AI summary",
  },
  {
    id: "a3",
    type: "created",
    noteTitle: "Team Standup — October 14",
    noteId: "n3",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    description: "Created new note",
  },
  {
    id: "a4",
    type: "shared",
    noteTitle: "UI Design System Principles",
    noteId: "n4",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
    description: "Shared publicly",
  },
  {
    id: "a5",
    type: "favorited",
    noteTitle: "Startup Ideas — Brainstorm",
    noteId: "n5",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
    description: "Added to favorites",
  },
  {
    id: "a6",
    type: "ai_used",
    noteTitle: "Q4 Product Strategy & Roadmap",
    noteId: "n1",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    description: "Extracted action items",
  },
  {
    id: "a7",
    type: "edited",
    noteTitle: "React Performance Optimization",
    noteId: "n6",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
    description: "Edited the note",
  },
  {
    id: "a8",
    type: "archived",
    noteTitle: "API Architecture — Microservices Patterns",
    noteId: "n8",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    description: "Moved to archive",
  },
];

export const MOCK_ANALYTICS: Analytics = {
  totalNotes: 47,
  totalWords: 28430,
  totalAIRequests: 134,
  favoritesCount: 8,
  archivedCount: 5,
  publicNotesCount: 3,
  productivityScore: 78,
  weeklyStats: generateWeeklyStats(),
  dailyActivity: generateDailyActivity(),
  topTags: TOP_TAGS,
  recentActivity: MOCK_ACTIVITY,
};

// ============================================================
// NOTIFICATIONS
// ============================================================
export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: "notif1",
    type: "success",
    title: "Note shared successfully",
    message: "\"UI Design System Principles\" is now publicly accessible.",
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
  },
  {
    id: "notif2",
    type: "info",
    title: "AI analysis complete",
    message: "Your summary for \"Q4 Product Strategy\" is ready.",
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
  },
  {
    id: "notif3",
    type: "warning",
    title: "AI usage at 80%",
    message: "You've used 107/134 AI requests this month.",
    read: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
  {
    id: "notif4",
    type: "success",
    title: "Auto-saved",
    message: "Your note was auto-saved 2 minutes ago.",
    read: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
];

// ============================================================
// AI MOCK RESPONSES
// ============================================================
export const MOCK_AI_SUMMARIES: Record<string, string> = {
  n1: "This Q4 strategy document outlines three key focus areas: AI integration (writing assistant, smart search), enterprise features (SSO, permissions, audit logs), and mobile experience (React Native app). The timeline spans October through December with clear milestones, targeting 40% DAU growth, 25% churn reduction, and NPS > 60.",
  n2: "Comprehensive ML study notes covering neural network fundamentals including activation functions (ReLU, Sigmoid, Tanh), backpropagation algorithm with gradient descent implementation in Python, and regularization techniques (L1, L2, Dropout). Suitable for intermediate-level ML practitioners.",
  n3: "Team standup from October 14 with four attendees. Key updates: API refactor PR ready, onboarding mockups delivered, auth bug fixed in production. Main blockers: design mockups needed for onboarding (Alex) and copy needed for error states (Marcus). Four action items assigned with owners.",
};

export const MOCK_AI_ACTION_ITEMS: Record<string, string[]> = {
  n1: [
    "Launch AI writing assistant beta by end of October",
    "Begin SSO & SAML integration architecture design",
    "Set up React Native development environment",
    "Define enterprise permission model",
    "Schedule weekly progress reviews for Q4 initiatives",
  ],
  n3: [
    "Alex to review onboarding mockups by end of day",
    "Sarah to merge PR #234 by EOD",
    "Marcus to send error state copy document to team",
    "Priya to complete database indexing optimization by Friday",
  ],
};

export const MOCK_AI_TITLES: string[] = [
  "Strategic Product Vision: Q4 AI & Enterprise Roadmap",
  "Neural Networks Deep Dive: From Backprop to Regularization",
  "Team Sync Highlights: Blockers, Progress, and Next Steps",
  "Design System Bible: Typography, Color, and Components",
  "10 Startup Ideas Ranked: Where to Bet Your Time",
  "React at Scale: Performance Optimization Playbook",
];

export const MOCK_AI_CHAT_RESPONSES: AIMessage[] = [
  {
    id: "msg1",
    role: "assistant",
    content: "I've analyzed your note. The main theme is around strategic planning with clear execution milestones. Would you like me to help you expand any specific section or identify potential risks?",
    createdAt: new Date().toISOString(),
  },
];

export const MOCK_AI_PROMPTS = [
  "Summarize this note in 3 bullet points",
  "Extract all action items and deadlines",
  "Suggest a better title for this note",
  "Find logical gaps in this content",
  "Translate key concepts to simple terms",
  "Generate follow-up questions",
  "Identify the main argument",
  "Create a table of contents",
];
