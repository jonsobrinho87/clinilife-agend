'use client'

import Link from 'next/link'
import { Eye, Pencil, ChevronLeft, ChevronRight } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { getInitials } from '@/lib/utils'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'

const STATUS_CONFIG: Record<string, { label: string; variant: 'success' | 'destructive' | 'warning' | 'outline' }> = {
  ativo: { label: 'ATIVO', variant: 'success' },
  inativo: { label: 'INATIVO', variant: 'destructive' },
  pausado: { label: 'PENDENTE', variant: 'warning' },
  alta: { label: 'ALTA', variant: 'outline' },
}

interface PacientesTableProps {
  pacientes: any[]
  totalPages: number
  currentPage: number
  total: number
  planos: any[]
}

export function PacientesTable({ pacientes, totalPages, currentPage, total, planos }: PacientesTableProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  function goToPage(page: number) {
    const params = new URLSearchParams(searchParams.toString())
    params.set('page', String(page))
    router.push(`${pathname}?${params.toString()}`)
  }

  const pageSize = 10
  const from = (currentPage - 1) * pageSize + 1
  const to = Math.min(currentPage * pageSize, total)

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wider text-muted-foreground">Foto</th>
              <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wider text-muted-foreground">Nome</th>
              <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wider text-muted-foreground">Status</th>
              <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wider text-muted-foreground">Plano</th>
              <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wider text-muted-foreground">Professor</th>
              <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wider text-muted-foreground">Próxima Sessão</th>
              <th className="text-right px-4 py-3 font-semibold text-xs uppercase tracking-wider text-muted-foreground">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {pacientes.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-12 text-muted-foreground">
                  Nenhum paciente encontrado
                </td>
              </tr>
            ) : (
              pacientes.map(p => {
                const statusInfo = STATUS_CONFIG[p.status] ?? { label: p.status, variant: 'outline' as const }
                const financeiro = p.financeiro_paciente?.[0]
                const planoNome = planos.find((pl: any) => pl.id === financeiro?.plano_id)?.nome ?? '—'
                const perfilPilates = p.perfil_pilates?.[0]
                const professorNome = perfilPilates?.usuarios?.nome ?? '—'

                return (
                  <tr key={p.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3">
                      <Avatar className="w-9 h-9">
                        <AvatarImage src={p.foto_url} />
                        <AvatarFallback className="text-xs">{getInitials(p.nome)}</AvatarFallback>
                      </Avatar>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium">{p.nome}</p>
                        {p.email && <p className="text-xs text-muted-foreground">{p.email}</p>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{planoNome}</td>
                    <td className="px-4 py-3 text-muted-foreground">{professorNome}</td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">—</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                          <Link href={`/pacientes/${p.id}`}>
                            <Eye className="w-3.5 h-3.5" />
                          </Link>
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                          <Link href={`/pacientes/${p.id}/editar`}>
                            <Pencil className="w-3.5 h-3.5" />
                          </Link>
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-border">
        <p className="text-xs text-muted-foreground">
          Mostrando {from} a {to} de {total} pacientes
        </p>
        <div className="flex items-center gap-1">
          <Button
            variant="outline" size="icon" className="h-7 w-7"
            disabled={currentPage === 1}
            onClick={() => goToPage(currentPage - 1)}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </Button>
          {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
            const pageNum = i + 1
            return (
              <Button
                key={pageNum}
                variant={pageNum === currentPage ? 'default' : 'outline'}
                size="icon"
                className="h-7 w-7 text-xs"
                onClick={() => goToPage(pageNum)}
              >
                {pageNum}
              </Button>
            )
          })}
          {totalPages > 5 && <span className="text-muted-foreground text-xs px-1">...</span>}
          {totalPages > 5 && (
            <Button
              variant={currentPage === totalPages ? 'default' : 'outline'}
              size="icon" className="h-7 w-7 text-xs"
              onClick={() => goToPage(totalPages)}
            >
              {totalPages}
            </Button>
          )}
          <Button
            variant="outline" size="icon" className="h-7 w-7"
            disabled={currentPage === totalPages}
            onClick={() => goToPage(currentPage + 1)}
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </Card>
  )
}
