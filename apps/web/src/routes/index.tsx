import { createFileRoute } from '@tanstack/react-router'
import { Configurator } from '@/components/configurator'
import { catalog } from '@/lib/catalog'

export const Route = createFileRoute('/')({
  component: () => <Configurator catalog={catalog} />,
})
