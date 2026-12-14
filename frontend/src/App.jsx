import Components01To04 from './pages/showcase/vihal'
import Components05To08 from './pages/showcase/Aaisha'
import Components09To12 from './pages/showcase/Minidu'
import Components13To16 from './pages/showcase/Harshani'

// Register the four showcase sections once. Each contributor edits their own file.
const sections = [
  { id: 'components-01-04', range: '01–04', title: 'Vihal Sasnuka', description: 'Buttons, action buttons, input fields and search', Component: Components01To04 },
  { id: 'components-05-08', range: '05–08', title: 'Aaisha', description: 'Selection, date and time, text fields and status', Component: Components05To08 },
  { id: 'components-09-12', range: '09–12', title: 'Minidu', description: 'Pagination, overlays, feedback and validation', Component: Components09To12 },
  { id: 'components-13-16', range: '13–16', title: 'Harshani', description: 'Loading, empty states, tooltip and table elements', Component: Components13To16 },
]

export default function App() {
  return (
    <div className="min-h-screen bg-app-background">
      <header className="border-b border-divider bg-white">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-3 px-6 py-4">
          <div className="flex items-center gap-3">
            <div aria-hidden="true" className="flex size-10 items-center justify-center rounded-[6px] bg-primary text-page-title font-semibold text-white">F</div>
            <div>
              <h1 className="text-main-heading font-semibold text-body-text">Fuchsius UI</h1>
              <p className="text-label text-muted">Shared frontend component library</p>
            </div>
          </div>
          <span className="text-label font-medium text-muted">16 component families</span>
        </div>
      </header>
      <main className="mx-auto max-w-[1500px] space-y-8 p-6">
        <div>
          <h2 className="text-page-title font-semibold">Component showcase</h2>
          <p className="mt-1 text-body text-muted">Review the reusable components and test their states in one place.</p>
          <nav aria-label="Contributor sections" className="mt-4 flex flex-wrap gap-2">
            {sections.map(({ id, range }) => (
              <a key={id} href={`#${id}`} className="rounded-[6px] border border-divider bg-white px-3 py-2 text-label font-medium text-primary-dark hover:bg-primary-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                Components {range}
              </a>
            ))}
          </nav>
        </div>
        {sections.map(({ id, range, title, description, Component }) => (
          <section key={id} id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-divider pb-3">
              <div>
                <h2 id={`${id}-heading`} className="text-page-title font-semibold">{title} <span className="font-medium text-muted">· {range}</span></h2>
                <p className="mt-1 text-body text-muted">{description}</p>
              </div>
              <span className="text-label text-muted">4 component families</span>
            </div>
            <Component />
          </section>
        ))}
      </main>
    </div>
  )
}
