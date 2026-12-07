import { ServiceForm, SettingsForm } from '@/components/admin/admin-forms'
import { repo } from '@/lib/data'

export default async function AdminContentPage() {
  const [settings, services] = await Promise.all([repo.getSettings(), repo.listServices()])
  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-4">
        <h1 className="font-serif text-3xl font-semibold">Website content</h1>
        <SettingsForm settings={settings} />
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="font-serif text-2xl font-semibold">Services</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {services.map((s) => (
            <ServiceForm key={s.id} service={s} />
          ))}
        </div>
      </section>
    </div>
  )
}
