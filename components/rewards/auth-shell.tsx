import Image from 'next/image'

export function AuthShell({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-2 md:items-center md:px-6 md:py-20">
      <div className="relative hidden aspect-[4/5] overflow-hidden rounded-md bg-ink md:block">
        <Image
          src="/images/dispensers-wall.jpg"
          alt=""
          fill
          sizes="50vw"
          className="object-cover object-top"
        />
      </div>
      <div className="mx-auto flex w-full max-w-md flex-col gap-6">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-bronze">FM CLICK Rewards</p>
          <h1 className="font-serif text-4xl font-semibold">{title}</h1>
          <p className="leading-relaxed text-muted-foreground">{intro}</p>
        </div>
        {children}
      </div>
    </div>
  )
}
