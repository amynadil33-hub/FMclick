import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { JoinForm, LinkForm } from '@/components/rewards/auth-forms'
import { AuthShell } from '@/components/rewards/auth-shell'
import { requireViewer } from '@/lib/auth'
import { repo } from '@/lib/data'

export const metadata: Metadata = { title: 'Finish joining', robots: { index: false } }

export default async function JoinPage() {
  const viewer = await requireViewer('/rewards/join')
  if (await repo.getMemberForUser(viewer.id)) redirect('/rewards')

  return (
    <AuthShell title="Finish joining" intro="Add your mobile number so staff can find you at the counter.">
      <JoinForm defaultName={viewer.name === viewer.email ? '' : viewer.name} />
      <div className="flex flex-col gap-4 border-t border-border pt-6">
        <div>
          <h2 className="font-serif text-xl font-semibold">Already joined in store?</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Link your existing membership to keep your points and category.
          </p>
        </div>
        <LinkForm />
      </div>
    </AuthShell>
  )
}
