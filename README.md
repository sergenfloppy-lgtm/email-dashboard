# Email Dashboard

A modern, unified email dashboard for managing multiple email accounts in one place. Built with Next.js 14, TypeScript, and Tailwind CSS.

## Features

### Core Functionality
- ✅ **Multi-Account Support** - Add unlimited IMAP email accounts
- ✅ **Unified Inbox** - View all emails from all accounts in one place
- ✅ **Real-Time Sync** - Fetch emails from your accounts on demand
- ✅ **Email Management** - Read, star, and organize your emails
- ✅ **Search & Filter** - Filter by unread, starred, or all emails
- ✅ **Account Filtering** - View emails from specific accounts
- ✅ **Attachment Support** - View and manage email attachments
- ✅ **Color-Coded Accounts** - Each account has a unique color for easy identification

### Supported Providers
- ✅ **Custom IMAP** - Any IMAP/SMTP server
- ✅ **Gmail** - Via IMAP (use App Password)
- ✅ **Outlook/Office 365** - Via IMAP
- ✅ **iCloud Mail** - Via IMAP
- ⏳ **OAuth2 Integration** - Coming soon for Gmail/Outlook

## Tech Stack

- **Frontend**: Next.js 14 (App Router) + React 19
- **Styling**: Tailwind CSS
- **Database**: SQLite + Prisma ORM
- **Email**: IMAP protocol (node-imap + mailparser)
- **Icons**: Lucide React

## Installation

### Prerequisites
- Node.js 18+ and npm
- Git

### Setup

```bash
# Clone the repo
git clone https://github.com/sergenfloppy-lgtm/email-dashboard.git
cd email-dashboard

# Install dependencies
npm install

# Initialize database
npx prisma generate
npx prisma db push

# Start dev server
npm run dev
```

Open http://localhost:3000 in your browser.

## Usage

### Adding an Email Account

1. Click **"Add Account"** in the sidebar
2. Choose your provider or select "IMAP / Custom"
3. Fill in your email credentials:
   - **Account Name**: A label for this account (e.g., "Personal Gmail")
   - **Email Address**: Your email address
   - **IMAP Host**: Your email provider's IMAP server
   - **IMAP Port**: Usually 993 for SSL
   - **Username**: Usually your email address
   - **Password**: Your password or app password

#### Quick Setup Presets

The dashboard includes quick setup buttons for common providers:

- **Gmail**: `imap.gmail.com:993` / `smtp.gmail.com:465`
  - ⚠️ Use an [App Password](https://support.google.com/accounts/answer/185833), not your regular password
- **Outlook**: `outlook.office365.com:993` / `smtp.office365.com:587`
- **iCloud**: `imap.mail.me.com:993` / `smtp.mail.me.com:587`

### Syncing Emails

- Click **"Sync All"** to fetch emails from all accounts
- Click the refresh icon next to an account to sync just that account
- First sync may take a moment depending on email count

### Managing Emails

- **View**: Click an email to open it in the viewer
- **Star**: Click the star icon to mark important emails
- **Mark Read**: Emails are automatically marked as read when opened
- **Filter**: Use the sidebar folders to filter by All, Unread, or Starred

## Project Structure

```
email-dashboard/
├── app/
│   ├── api/
│   │   ├── accounts/      # Account management endpoints
│   │   └── emails/        # Email fetch and sync endpoints
│   ├── dashboard/         # Main dashboard page
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── AddAccountModal.tsx  # Add account form
│   ├── EmailList.tsx        # Email list sidebar
│   └── EmailViewer.tsx      # Email detail viewer
├── lib/
│   ├── email/
│   │   └── imap.ts          # IMAP client wrapper
│   ├── db/
│   │   └── prisma.ts        # Prisma client
│   └── utils.ts             # Utility functions
├── prisma/
│   ├── schema.prisma        # Database schema
│   └── dev.db               # SQLite database
└── types/
    └── index.ts             # TypeScript types
```

## Database Schema

The app uses two main models:

### Account
- Stores email account credentials
- IMAP/SMTP connection details
- OAuth tokens (for future Gmail/Outlook integration)
- UI color for account identification

### Email
- Stores fetched emails
- Linked to accounts
- Includes metadata (from, to, subject, body, attachments)
- Flags for read/starred status

## API Endpoints

### Accounts
- `GET /api/accounts` - List all accounts
- `POST /api/accounts` - Add new account
- `DELETE /api/accounts?id=<id>` - Remove account

### Emails
- `GET /api/emails` - List emails (with optional filters)
- `PATCH /api/emails` - Update email (mark read/starred)
- `POST /api/emails/sync` - Sync emails from IMAP server

## Security Considerations

⚠️ **Important**: This is a local-first application. Credentials are stored in SQLite without encryption.

**For production use, you should:**
- Encrypt stored passwords (use `crypto.scrypt` or similar)
- Use environment variables for sensitive data
- Implement proper authentication
- Use OAuth2 instead of passwords when possible
- Run behind HTTPS
- Add rate limiting

## Limitations & Future Improvements

### Current Limitations
- No email sending (SMTP integration coming)
- No OAuth2 (only IMAP credentials)
- SQLite only (no multi-user support)
- No real-time push notifications
- No email composition/reply
- Attachments are detected but not downloadable yet

### Planned Features (v2.0)
- [ ] Email composition and sending
- [ ] Reply/Reply-all/Forward
- [ ] OAuth2 for Gmail and Outlook
- [ ] Real-time email push (IMAP IDLE)
- [ ] Attachment downloads
- [ ] Full-text search
- [ ] Email threads/conversations
- [ ] PostgreSQL support for multi-user
- [ ] Desktop app (Electron)
- [ ] Mobile responsive design
- [ ] Dark mode
- [ ] Email rules and filters
- [ ] Notification system

## Troubleshooting

**Can't connect to IMAP server**
- Double-check your credentials
- For Gmail, make sure you're using an App Password
- Verify IMAP is enabled in your email provider settings
- Check firewall rules aren't blocking ports 993/587

**Emails not syncing**
- Make sure the account was added successfully
- Check browser console for errors
- Try syncing just one account first
- Some providers have rate limits

**"Failed to sync emails" error**
- Check your IMAP credentials are correct
- Ensure your email provider supports IMAP
- Try disabling TLS if you get SSL errors (not recommended for production)

## Development

```bash
# Run development server with hot reload
npm run dev

# Build for production
npm run build

# Start production server
npm start

# View database in Prisma Studio
npm run db:studio

# Reset database
rm prisma/dev.db
npx prisma db push
```

## Contributing

PRs welcome! Areas for improvement:
- OAuth2 implementation
- Email sending functionality
- Better attachment handling
- Search and advanced filtering
- UI/UX enhancements
- Mobile responsiveness

## License

MIT License

---

**Built by Sergenfloppy** | 2026-03-06

**Tech Stack**: Next.js 14, React 19, TypeScript, Tailwind CSS, Prisma, SQLite, node-imap

**Status**: v1.0 - Core features complete ✅
