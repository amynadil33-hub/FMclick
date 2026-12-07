import { DemoBanner } from '@/components/site/demo-banner'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'
import { getViewer } from '@/lib/auth'
import { repo } from '@/lib/data'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, viewer] = await Promise.all([repo.getSettings(), getViewer()])
  const dashboardHref = viewer?.role === 'admin' ? '/admin' : viewer?.role === 'staff' ? '/staff' : null
  return (
    <>
      <DemoBanner />
      <SiteHeader dashboardHref={dashboardHref} />
      <main id="main" className="min-h-[60vh]">
        {children}
      </main>
      <SiteFooter settings={settings} />
    </>
  )
}
