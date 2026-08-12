<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# EduMaster - Learning Management System

A modern, feature-rich Learning Management System (LMS) built with React, TypeScript, and Firebase. EduMaster provides a comprehensive platform for online education with role-based access control for Admins, Teachers, and Students.

View your app in AI Studio: https://ai.studio/apps/affaadb1-b5ed-448a-8ff5-a91689b8c244

## 🚀 Features

### Multi-Role Architecture
- **Admin**: Full system control, user management, course approvals, category & certificate management
- **Teacher**: Course creation, lesson management, assignment & quiz creation, student submission review
- **Student**: Course enrollment, progress tracking, assignment submission, quiz attempts, certificate earning

### Core Features
- 📚 **Course Management** - Create, browse, and manage courses with rich content
- 🎯 **Assignments** - Submit and grade assignments with feedback
- 📝 **Quizzes** - Interactive quizzes with automatic grading
- 📊 **Progress Tracking** - Real-time learning progress analytics
- 🏆 **Certificates** - Automated certificate generation upon course completion
- 🔐 **Authentication** - Secure Firebase authentication with role-based access
- 🎨 **Modern UI** - Beautiful, responsive design with Tailwind CSS & Framer Motion
- 📱 **Responsive Design** - Works seamlessly on desktop, tablet, and mobile

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| **Frontend** | React 19, TypeScript, Vite |
| **Styling** | Tailwind CSS 4, clsx, tailwind-merge |
| **Animations** | Motion (Framer Motion) |
| **Icons** | Lucide React |
| **Backend** | Firebase (Firestore, Auth) |
| **State Management** | Zustand |
| **Routing** | React Router v6 |
| **Utilities** | date-fns, dotenv |

## 📁 Project Structure

```
/workspace
├── src/
│   ├── components/     # Reusable UI components
│   ├── constants/      # App constants (roles, routes, status types)
│   ├── features/       # Feature modules by role
│   │   ├── admin/      # Admin dashboard & management
│   │   ├── teacher/    # Teacher tools & course management
│   │   └── student/    # Student learning interface
│   ├── hooks/          # Custom React hooks
│   ├── layouts/        # Page layout components
│   ├── lib/            # Utility libraries
│   ├── pages/          # Page components
│   │   ├── auth/       # Authentication pages
│   │   ├── private/    # Protected role-based pages
│   │   └── public/     # Public facing pages
│   ├── routes/         # Routing configuration
│   ├── services/       # API & Firebase services
│   ├── store/          # Zustand state stores
│   └── utils/          # Helper functions
├── server.ts           # Express development server
├── firebase-applet-config.json
├── firestore.rules     # Firestore security rules
└── package.json
```

## 🏃 Run Locally

**Prerequisites:** Node.js (v18 or higher recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd <project-directory>
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   
   Create a `.env.local` file in the root directory:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   
   Navigate to `http://localhost:5173` (or the port shown in terminal)

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Build production-ready bundle |
| `npm run preview` | Preview production build locally |
| `npm run clean` | Remove build artifacts |
| `npm run lint` | Run TypeScript type checking |

## 🔑 User Roles

### Admin Console
- Dashboard with system overview
- User management (create, edit, delete users)
- Course approval workflow
- Category management
- Certificate management
- Analytics and reporting

### Teacher Dashboard
- Course creation and management
- Lesson planning and content upload
- Assignment creation and grading
- Quiz builder with auto-grading
- Student submission review
- Performance analytics

### Student Portal
- Course catalog and enrollment
- Interactive course player
- Assignment submission
- Quiz attempts with instant feedback
- Progress tracking
- Certificate viewing and download

## 🔐 Authentication Flow

1. Users register/login via Firebase Auth
2. Role-based routing protects sensitive features
3. Firestore security rules enforce data access
4. Session management via Zustand store

## 📦 Dependencies

### Production
- `@google/genai` - Google AI integration
- `firebase` - Firebase SDK
- `react-router-dom` - Client-side routing
- `zustand` - Lightweight state management
- `motion` - Animation library
- `lucide-react` - Icon library
- `tailwindcss` - Utility-first CSS

### Development
- `typescript` - Type safety
- `vite` - Fast build tool
- `tsx` - TypeScript execution

## 🎨 Design Principles

- **Bold Typography**: Uppercase headings with tight tracking
- **Vibrant Accents**: Blue accent colors for CTAs
- **Smooth Animations**: Micro-interactions throughout
- **Card-Based Layout**: Clean, modular component design
- **Accessibility**: Semantic HTML and ARIA labels

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is proprietary software. All rights reserved.

## 📞 Support

For questions or issues:
- View documentation in AI Studio
- Check Firestore security rules for data access patterns
- Review service files for API integration details

---

<div align="center">
  <strong>Built with ❤️ using React + Firebase + TypeScript</strong>
</div>
