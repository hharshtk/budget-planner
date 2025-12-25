# BudgetPal - Personal Finance Tracker

A full-featured expense tracker web app built with Next.js (App Router), shadcn/ui, Tailwind CSS, and Recharts.

## Features

### 📊 Dashboard
- Overview of income, expenses, savings, and net worth for the current month
- Interactive pie chart showing expense breakdown by category
- Bar chart comparing income vs expenses over the last 6 months
- Quick access to recent transactions and budget status

### 💸 Transaction Management
- Add, edit, and delete income/expense transactions
- Filter by type, category, date range, and search term
- CSV import/export functionality
- Organized list with color-coded indicators (green for income, red for expenses)

### 💰 Budget Tracking
- Set monthly or yearly budgets for expense categories
- Visual progress bars showing spending vs budget
- Alert system when approaching or exceeding budget limits
- Budget vs Actual comparison chart

### 📈 Net Worth Tracking
- Track assets (cash, investments, property, vehicles, other)
- Track liabilities (credit cards, loans, mortgages, other)
- Asset allocation pie chart
- Net worth trend over time (with snapshot recording)

### 🏷️ Category Management
- Predefined expense and income categories
- Create custom categories with personalized colors
- View transaction count per category

### ⚙️ Settings
- Light/Dark/System theme support
- Data overview showing stored records count
- Export all data to JSON backup
- Import data from backup file
- Clear all data option

## Tech Stack

- **Framework**: Next.js 15+ with App Router
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui
- **Charts**: Recharts
- **Icons**: Lucide React
- **Database**: IndexedDB (via idb library)
- **Date Handling**: date-fns
- **State Management**: React Context API
- **Notifications**: Sonner (toast)

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

### Open in browser
Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx           # Dashboard
│   ├── transactions/      # Transactions page
│   ├── budgets/           # Budget management
│   ├── net-worth/         # Net worth tracking
│   ├── categories/        # Category management
│   └── settings/          # Settings page
├── components/
│   ├── ui/                # shadcn/ui components
│   ├── layout/            # Sidebar, navigation
│   ├── dashboard/         # Dashboard charts & cards
│   ├── transactions/      # Transaction dialogs
│   ├── budgets/           # Budget dialogs
│   ├── net-worth/         # Asset/Liability dialogs
│   └── categories/        # Category dialogs
└── lib/
    ├── types.ts           # TypeScript interfaces
    ├── constants.ts       # App constants & defaults
    ├── db.ts              # IndexedDB operations
    ├── context.tsx        # React Context provider
    ├── helpers.ts         # Utility functions
    └── utils.ts           # shadcn utilities
```

## UI Conventions

- **Green**: Income, positive values, assets
- **Red**: Expenses, negative values, liabilities, budget alerts
- **Blue**: Neutral values, net worth
- **Yellow**: Budget warnings (near limit)

## Data Persistence

All data is stored locally in your browser using IndexedDB. No data is sent to any server. You can:
- Export your data as JSON for backup
- Import previously exported data
- Clear all data when needed

## Responsive Design

The app is fully responsive with:
- Mobile-first approach
- Collapsible sidebar on mobile
- Adaptive layouts for all screen sizes
- Touch-friendly interactions

## License

MIT
