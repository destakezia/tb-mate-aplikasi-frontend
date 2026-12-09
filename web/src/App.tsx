import { lazy, Suspense } from 'react'
import { createHashRouter, createBrowserRouter, Link, Navigate, Outlet, RouterProvider, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { AppLayout } from '@/components/layout/AppLayout'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui'
import LoginPage from '@/pages/LoginPage'

const DashboardPage = lazy(() => import('@/pages/DashboardPage'))
const InterventionsPage = lazy(() => import('@/pages/InterventionsPage'))
const PatientsPage = lazy(() => import('@/pages/PatientsPage'))
const PatientDetailPage = lazy(() => import('@/pages/PatientDetailPage'))
const KadersPage = lazy(() => import('@/pages/KadersPage'))
const ReportsPage = lazy(() => import('@/pages/ReportsPage'))
const SettingsPage = lazy(() => import('@/pages/SettingsPage'))
const SelectAccessPage = lazy(() => import('@/pages/SelectAccessPage'))

function FullLoader() {
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <Loader2 className="size-7 animate-spin text-brand-500" />
    </div>
  )
}

function RequireAuth() {
  const { status } = useAuth()
  const location = useLocation()
  if (status === 'loading') return <FullLoader />
  if (status === 'guest') return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  return (
    <Suspense fallback={<FullLoader />}>
      <Outlet />
    </Suspense>
  )
}

function NotFound() {
  return (
    <div className="grid min-h-[60vh] place-items-center text-center">
      <div>
        <div className="text-6xl font-extrabold text-brand-500">404</div>
        <p className="mt-2 text-sm text-muted">Halaman tidak ditemukan.</p>
        <Link to="/"><Button className="mt-5">Kembali ke Dashboard</Button></Link>
      </div>
    </div>
  )
}

const routes = [
  { path: '/login', element: <LoginPage /> },
  {
    element: <RequireAuth />,
    children: [
      { path: 'pilih-akses', element: <SelectAccessPage /> },
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'intervensi', element: <InterventionsPage /> },
          { path: 'pasien', element: <PatientsPage /> },
          { path: 'pasien/:id', element: <PatientDetailPage /> },
          { path: 'kader', element: <KadersPage /> },
          { path: 'laporan', element: <ReportsPage /> },
          { path: 'pengaturan', element: <SettingsPage /> },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
]

// Build demo (satu file HTML) memakai hash router agar bisa dibuka tanpa server
const router = import.meta.env.MODE === 'demo' ? createHashRouter(routes) : createBrowserRouter(routes, { basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' })

export default function App() {
  return <RouterProvider router={router} />
}
