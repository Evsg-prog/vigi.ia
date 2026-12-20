import { Navigate, Route, Routes, useLocation } from 'react-router'
import { Carregando } from './components/ui.jsx'
import { AuthProvider } from './contexts/AuthProvider.jsx'
import { SessionDataProvider } from './contexts/SessionDataProvider.jsx'
import { podeAcessar } from './data/permissions.js'
import { useAuth } from './hooks/useAuth.js'
import { AppLayout } from './layouts/AppLayout.jsx'
import AccessDeniedPage from './pages/AccessDeniedPage.jsx'
import AnalyzeHubPage from './pages/AnalyzeHubPage.jsx'
import AuditPage from './pages/AuditPage.jsx'
import CaseDetailPage from './pages/CaseDetailPage.jsx'
import CasesPage from './pages/CasesPage.jsx'
import EvidencePage from './pages/EvidencePage.jsx'
import HomePage from './pages/HomePage.jsx'
import LinkCheckPage from './pages/LinkCheckPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import MessageCheckPage from './pages/MessageCheckPage.jsx'
import MorePage from './pages/MorePage.jsx'
import NewCasePage from './pages/NewCasePage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import ProtectionPage from './pages/ProtectionPage.jsx'
import RelationsPage from './pages/RelationsPage.jsx'
import ReportCenterPage from './pages/ReportCenterPage.jsx'
import ReportsPage from './pages/ReportsPage.jsx'
import ResultPage from './pages/ResultPage.jsx'

export default function App() {
  return (
    <AuthProvider>
      <SessionDataProvider>
        <Rotas />
      </SessionDataProvider>
    </AuthProvider>
  )
}

function Rotas() {
  return (
    <Routes>
      <Route path="/entrar" element={<LoginPage />} />
      <Route
        element={
          <ExigeLogin>
            <AppLayout />
          </ExigeLogin>
        }
      >
        <Route index element={<HomePage />} />
        <Route path="analisar" element={<AnalyzeHubPage />} />
        <Route path="analisar/link" element={<LinkCheckPage />} />
        <Route path="analisar/mensagem" element={<MessageCheckPage />} />
        <Route path="analisar/resultado" element={<ResultPage />} />
        <Route path="casos" element={<CasesPage />} />
        <Route path="casos/novo" element={<NewCasePage />} />
        <Route path="casos/:codigo" element={<CaseDetailPage />} />
        <Route path="provas" element={<EvidencePage />} />
        <Route
          path="relacoes"
          element={
            <ExigeArea area="relacoes">
              <RelationsPage />
            </ExigeArea>
          }
        />
        <Route path="relatorios" element={<ReportsPage />} />
        <Route path="protecao" element={<ProtectionPage />} />
        <Route path="denuncias" element={<ReportCenterPage />} />
        <Route path="auditoria" element={<AuditPage />} />
        <Route path="mais" element={<MorePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

function ExigeLogin({ children }) {
  const { perfil, carregando } = useAuth()
  const local = useLocation()
  if (carregando) return <Carregando texto="Abrindo o VIGIA…" />
  if (!perfil) return <Navigate to="/entrar" replace state={{ de: local.pathname }} />
  return children
}

/** Bloqueia a página para perfis sem permissão, mesmo quando a URL é digitada direto. */
function ExigeArea({ area, children }) {
  const { perfil } = useAuth()
  if (!podeAcessar(perfil?.role, area)) return <AccessDeniedPage area={area} />
  return children
}
