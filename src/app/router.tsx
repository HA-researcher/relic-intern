import { createBrowserRouter, Navigate } from 'react-router'
import { LoginPage } from '@/features/account/LoginPage'
import { PassPage } from '@/features/account/PassPage'
import { PrivacyPage } from '@/features/account/PrivacyPage'
import { SettingsPage } from '@/features/account/SettingsPage'
import { SignUpPage } from '@/features/account/SignUpPage'
import { ExportPage } from '@/features/export/ExportPage'
import { ImportPage } from '@/features/export/ImportPage'
import { PrDetailPage } from '@/features/pr/PrDetailPage'
import { PrListPage } from '@/features/pr/PrListPage'
import { PrNewPage } from '@/features/pr/PrNewPage'
import { SeedDetailPage } from '@/features/seeds/SeedDetailPage'
import { SeedsPage } from '@/features/seeds/SeedsPage'
import { MemoPage } from '@/features/today/MemoPage'
import { PlantedPage } from '@/features/today/PlantedPage'
import { ReviewPage } from '@/features/today/ReviewPage'
import { TodayPage } from '@/features/today/TodayPage'
import { AppLayout } from './AppLayout'
import { RootLayout } from './RootLayout'

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/signup', element: <SignUpPage /> },
      { path: '/privacy', element: <PrivacyPage /> },
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <TodayPage /> },
          { path: 'memo', element: <MemoPage /> },
          { path: 'seeds', element: <SeedsPage /> },
          { path: 'seeds/:id', element: <SeedDetailPage /> },
          { path: 'seeds/:id/review', element: <ReviewPage /> },
          { path: 'seeds/:id/planted', element: <PlantedPage /> },
          { path: 'pr', element: <PrListPage /> },
          { path: 'pr/new', element: <PrNewPage /> },
          { path: 'pr/:id', element: <PrDetailPage /> },
          { path: 'export', element: <ExportPage /> },
          { path: 'import', element: <ImportPage /> },
          { path: 'pass', element: <PassPage /> },
          { path: 'settings', element: <SettingsPage /> },
        ],
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
