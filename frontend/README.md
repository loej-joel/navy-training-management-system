# Nigerian Navy Training Management System - Frontend

Modern React.js frontend application for the Nigerian Navy Training Management System with role-based dashboards and comprehensive training management features.

## 🚀 Tech Stack

- **Framework:** React 18.3+
- **Build Tool:** Vite 5.4+
- **Routing:** React Router DOM 7.1+
- **HTTP Client:** Axios 1.7+
- **Styling:** Custom CSS with Navy theme
- **State Management:** React Context API

## 📁 Project Structure

```
frontend/
├── public/              # Static assets
├── src/
│   ├── assets/         # Images, fonts, etc.
│   ├── components/     # React components
│   │   ├── auth/      # Login, Register
│   │   ├── personnel/ # Personnel dashboard
│   │   ├── moderator/ # Moderator dashboard
│   │   ├── admin/     # Admin dashboard
│   │   └── common/    # Shared components
│   ├── context/       # React Context (Auth, etc.)
│   ├── pages/         # Page components
│   ├── services/      # API services
│   ├── utils/         # Helper functions
│   │   ├── constants.js  # API endpoints, constants
│   │   └── helpers.js    # Utility functions
│   ├── App.jsx        # Main App component
│   ├── main.jsx       # Entry point
│   └── index.css      # Global styles
├── .gitignore
├── package.json
├── vite.config.js
└── README.md
```

## 🎨 Design System

### Colors
- **Navy Dark:** `#001f3f` - Primary brand color
- **Navy Primary:** `#0074D9` - Interactive elements
- **Navy Light:** `#39CCCC` - Accents
- **Success:** `#10b981` - Completed, active
- **Warning:** `#f59e0b` - Pending, in progress
- **Error:** `#ef4444` - Failed, errors

### Typography
- **Font Family:** System fonts (Segoe UI, Roboto, etc.)
- **Headings:** 600 weight, Navy Dark color
- **Body:** 400 weight, Gray 900 color

## 🔧 Installation & Setup

### Prerequisites
- Node.js v20.18.0 or higher
- npm v10.8.2 or higher
- Backend API running on `http://localhost:3000`

### Install Dependencies
```bash
npm install
```

### Development Server
```bash
npm run dev
```

Runs the app at `http://localhost:5173/`

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## 🔐 Authentication

The application uses JWT (JSON Web Token) authentication:

- **Access Token:** 30-minute expiry, stored in localStorage
- **Refresh Token:** 7-day expiry, automatically refreshes access token
- **Auto-logout:** When tokens expire or on manual logout

### Login Credentials (Test)

**Super Admin:**
- Navy Number: `ADMIN001`
- Password: `SuperAdmin2024!SecurePass`

**Personnel:**
- Navy Number: `NN999001`
- Password: `Test1234!`

## 👥 User Roles & Features

### 1. Personnel
- View personal dashboard
- Browse available courses
- View enrolled courses
- Download certificates
- View profile

### 2. Moderator
- View assigned courses
- Manage course personnel
- Upload certificates
- Search personnel
- Track course completions

### 3. Super Admin
- Full system access
- Manage personnel
- Manage moderators
- Manage courses
- Assign moderators to courses
- View audit logs
- Generate reports

## 📡 API Integration

The frontend connects to the backend API at `http://localhost:3000/api/v1`

### API Endpoints Used
- **Authentication:** `/auth/*`
- **Personnel:** `/personnel/*`
- **Moderator:** `/moderator/*`
- **Admin:** `/admin/*`
- **Documents:** `/documents/*`

All API calls are configured in `src/utils/constants.js` and handled by `src/services/api.js`

## 🛡️ Security Features

- JWT token authentication
- Automatic token refresh
- Role-based route protection
- Secure HTTP-only communication
- XSS protection
- CSRF protection via tokens

## 📱 Responsive Design

The application is fully responsive and works on:
- **Desktop:** 1920px and above
- **Laptop:** 1366px - 1919px
- **Tablet:** 768px - 1365px
- **Mobile:** 320px - 767px

## 🧪 Testing

### Manual Testing
1. Start backend: `cd backend && npm run start:dev`
2. Start frontend: `cd frontend && npm run dev`
3. Open `http://localhost:5173` in browser
4. Login with test credentials
5. Test all features per role

### Test Checklist
- [ ] Login/Logout
- [ ] Registration
- [ ] Personnel dashboard
- [ ] Moderator dashboard
- [ ] Admin dashboard
- [ ] File upload/download
- [ ] Role-based access control
- [ ] Responsive design

## 🔄 Development Workflow

1. **Start Backend:**
   ```bash
   cd backend
   npm run start:dev
   ```

2. **Start Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

3. **Make Changes:**
   - Edit components in `src/components/`
   - Hot reload automatically updates browser

4. **Test:**
   - Test in browser
   - Check console for errors
   - Test on different screen sizes

## 🚀 Deployment

### Production Build
```bash
npm run build
```

Output: `dist/` folder

### Deploy Options
1. **Static Hosting:** Netlify, Vercel, GitHub Pages
2. **Traditional Server:** Apache, Nginx
3. **Cloud:** AWS S3 + CloudFront, Azure Static Web Apps

### Environment Variables
Create `.env` file:
```env
VITE_API_URL=https://api.yourdomain.com/api/v1
VITE_APP_NAME=Navy Training System
```

## 📝 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## 🤝 Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit for review

## 📄 License

Nigerian Navy Training Management System - Internal Use Only

## 🆘 Troubleshooting

### "Cannot connect to API"
- Ensure backend is running on `http://localhost:3000`
- Check CORS settings in backend
- Verify `API_BASE_URL` in `constants.js`

### "Login fails"
- Check credentials
- Verify backend is accessible
- Check browser console for errors

### "Page not loading"
- Clear browser cache
- Delete `node_modules` and reinstall
- Check browser console for errors

## 📞 Support

For issues or questions, refer to:
- Backend documentation: `../backend/README.md`
- API documentation: `../backend/API_DOCUMENTATION.md`
- Testing guide: `../backend/TESTING_GUIDE.md`

---

**Version:** 1.0.0  
**Last Updated:** December 27, 2026  
**Node Version:** v20.18.0  
**React Version:** 18.3+
