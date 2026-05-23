'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { useCallback } from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface PacientesFiltrosProps {
  professores: Array<{ id: string; nome: string }>
  currentStatus?: string
  currentProfessor?: string
}

const STATUS_OPTIONS = [
  { value: 'todos', label: 'Todos' },
  { value: 'ativo', label: 'Ativo' },
  { value: 'inativo', label: 'Inativo' },
  { value: 'pausado', label: 'Pausado' },
  { value: 'alta', label: 'Alta' },
]

export function PacientesFiltros({ professores, currentStatus, currentProfessor }: PacientesFiltrosProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const updateParam = useCallback((key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value === 'todos' || value === '') {
      params.delete(key)
    } else {
      params.set(key, value)
    }
    params.delete('page')
    router.push(`${pathname}?${params.toString()}`)
  }, [pathname, router, searchParams])

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Select
        value={currentStatus ?? 'todos'}
        onValueChange={v => updateParam('status', v)}
      >
        <SelectTrigger className="w-36 h-9 text-sm">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          {STATUS_OPTIONS.map(o => (
            <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={currentProfessor ?? 'todos'}
        onValueChange={v => updateParam('professor', v)}
      >
        <SelectTrigger className="w-40 h-9 text-sm">
          <SelectValue placeholder="Professor" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todos">Todos</SelectItem>
          {professores.map(p => (
            <SelectItem key={p.id} value={p.id}>{p.nome}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select defaultValue="todos">
        <SelectTrigger className="w-36 h-9 text-sm">
          <SelectValue placeholder="Plano" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todos">Todos</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}
