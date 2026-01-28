# SCOPE - Client & Invoice Management Dashboard

A modern web application built with React, Supabase, and PostgreSQL for managing clients, invoices, receipts, and notes.

## 🚀 Features

### ✅ Complete Dashboard
- **Real-time Updates** - See changes instantly without refreshing the page
- **Client Management** - Create, edit, view, and delete clients
- **Invoice Management** - Create and track invoices with automatic calculations
- **Status Tracking** - Filter clients by status (current, potential, ex)
- **Search & Filter** - Quickly find clients and invoices
- **Statistics Dashboard** - Overview of totals, outstanding amounts, and more

### 🔐 Authentication
- User signup and login with Supabase Auth
- Protected routes - only authenticated users can access the dashboard
- Profile management linked to auth.users

### 🔄 Real-Time Subscriptions
- Live updates when clients are added, edited, or deleted
- Invoice changes reflected immediately across all open sessions
- Powered by Supabase Realtime

### 🎨 Modern UI
- Clean, professional design
- Responsive layout that works on desktop and mobile
- Color-coded badges for status visualization
- Smooth transitions and hover effects

## 📋 Tech Stack

- **Frontend**: React 19, React Router DOM
- **Backend**: Supabase (PostgreSQL + Auth + Realtime)
- **Styling**: SCSS with modern design system
- **Build Tool**: Vite

## 🛠️ Setup Instructions

### 1. Database Setup

First, run the SQL schema in your Supabase SQL Editor:

1. Open your Supabase project dashboard
2. Go to the SQL Editor
3. Copy the contents of `supabase_schema.sql`
4. **Important**: Skip lines 449-461 (the trigger creation) if you already have a profile creation trigger
5. Execute the SQL

This will create:
- `profiles` table (linked to auth.users)
- `clients` table
- `invoices` table
- `receipts` table
- `notes` table
- All necessary RLS policies
- Indexes for performance
- Automatic triggers for timestamps

### 2. Environment Variables

The `.env` file is already configured with your Supabase credentials:

```env
VITE_SUPABASE_URL="your-url-here"
VITE_SUPABASE_ANON_KEY="your-anon-key-here"
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## 📱 Using the Dashboard

### First Time Setup

1. **Sign Up**: Navigate to the login page and create an account
2. **Automatic Profile**: A profile is automatically created when you sign up
3. **Dashboard Access**: You'll be redirected to the dashboard

### Creating Clients

1. Click "**+ New Client**" from the dashboard or clients page
2. Fill in client information:
   - **Name** (required)
   - **Status** (required): current, potential, or ex
   - Contact details: email, phone
   - Company name and website
   - Full address information
   - Notes for internal reference
3. Click "**Create Client**"

**Real-time**: The client appears immediately in your client list!

### Managing Clients

- **View All Clients**: Navigate to Clients page
- **Search**: Use the search bar to find by name, email, or company
- **Filter**: Filter by status (All, Current, Potential, Ex)
- **Edit**: Click "Edit" button on any client
- **Delete**: Click "Delete" (will also delete associated invoices and receipts)

### Creating Invoices

1. Click "**+ New Invoice**" from the dashboard or invoices page
2. Select a client from the dropdown
3. Invoice number is auto-generated (format: INV-YYYYMM-XXX)
4. Set status: draft, sent, paid, overdue, or cancelled
5. Enter dates:
   - **Issue Date** (required)
   - Due Date (optional)
   - Paid Date (optional)
6. Enter amounts:
   - **Subtotal** (required)
   - Tax (optional)
   - Discount (optional)
   - **Total** is calculated automatically
   - Amount Paid (optional)
   - **Balance Due** is calculated automatically
7. Add notes and terms (optional)
8. Click "**Create Invoice**"

**Real-time**: The invoice appears immediately in your invoice list!

### Managing Invoices

- **View All Invoices**: Navigate to Invoices page
- **Statistics**: See total invoiced, paid, and outstanding amounts at a glance
- **Search**: Find invoices by number or client name
- **Filter**: Filter by status (All, Draft, Sent, Paid, Overdue)
- **Edit**: Click "Edit" button on any invoice
- **Delete**: Click "Delete" to remove an invoice

## 🗂️ Project Structure

```
scope/
├── src/
│   ├── Components/
│   │   ├── Login.jsx              # Login/Signup form
│   │   ├── Dashboard.jsx          # Main dashboard with stats
│   │   ├── ClientList.jsx         # Client list with filters
│   │   ├── ClientForm.jsx         # Create/edit client form
│   │   ├── InvoiceList.jsx        # Invoice list with filters
│   │   ├── InvoiceForm.jsx        # Create/edit invoice form
│   │   ├── Layout.jsx             # Navigation and layout
│   │   └── ProtectedRoute.jsx    # Route protection wrapper
│   ├── Context/
│   │   ├── AuthContext.jsx        # Authentication logic
│   │   └── DataContext.jsx        # CRUD operations + real-time
│   ├── App.jsx                    # Main app with routing
│   └── style.scss                 # All styles
├── supabase_schema.sql            # Complete database schema
├── .env                           # Environment variables
└── package.json                   # Dependencies
```

## 🔒 Security

### Row Level Security (RLS)

All tables have RLS enabled with policies ensuring:
- Users can only view/edit their own data
- Invoices are protected through client ownership
- Notes are protected through client ownership
- No data leaks between users

### Authentication

- Handled by Supabase Auth
- Secure password hashing
- Session management
- Protected API routes

## 🎨 Customization

### Changing Colors

Edit the SCSS variables in `src/style.scss`:

```scss
$primary: #4f46e5;        // Primary brand color
$secondary: #6b7280;      // Secondary color
$success: #10b981;        // Success/paid status
$warning: #f59e0b;        // Warning/overdue status
$danger: #ef4444;         // Danger/delete actions
```

### Adding New Features

The architecture is designed to be extensible:

1. **New Tables**: Add to `supabase_schema.sql` following the same pattern
2. **New CRUD Operations**: Add to `DataContext.jsx`
3. **New Components**: Create in `Components/` folder
4. **New Routes**: Add to `App.jsx` routing

## 🐛 Troubleshooting

### "trigger already exists" Error

If you get a trigger error when running the SQL schema:
- You already have a profile creation trigger
- Skip lines 449-461 in the schema
- The rest will work fine

### Dev Server Won't Start

If you get SCSS errors:
```bash
npm install -D sass-embedded
```

Then restart the dev server.

### Authentication Not Working

1. Check your `.env` file has correct Supabase credentials
2. Verify RLS policies are enabled in Supabase dashboard
3. Check browser console for errors

### Real-time Updates Not Working

1. Verify Realtime is enabled in your Supabase project settings
2. Check RLS policies allow SELECT operations
3. Check browser console for subscription errors

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

### Deploy to Vercel/Netlify

1. Connect your GitHub repository
2. Set environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
3. Build command: `npm run build`
4. Publish directory: `dist`

## 📝 Future Enhancements

Potential features to add:
- [ ] Receipt management UI
- [ ] Notes management UI
- [ ] Invoice PDF export
- [ ] Email invoice to clients
- [ ] Dashboard charts and graphs
- [ ] Multi-currency support
- [ ] Invoice templates
- [ ] Payment tracking
- [ ] Client portal
- [ ] Activity logs
- [ ] Tags and categories

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review the Supabase documentation
3. Check browser console for error messages

---

Built with ❤️ using React and Supabase
