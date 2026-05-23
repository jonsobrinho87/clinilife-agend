'use client'

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
  ContextMenuGroup,
  ContextMenuShortcut,
} from '@/components/ui/context-menu'
import {
  CheckCircle2,
  PenLine,
  Trash2,
  Plus,
  UserCheck,
  UserX,
  UserMinus,
  RotateCcw,
  User,
  ActivitySquare,
  Copy,
  Scissors,
  CreditCard,
  MessageCircle,
  RefreshCw,
} from 'lucide-react'

interface AgendamentoContextMenuProps {
  children: React.ReactNode
  onConcluir: () => void
  onNovo: () => void
  onEditar: () => void
  onExcluir: () => void
  onConfirmou: () => void
  onDesmarcou: () => void
  onFaltou: () => void
  onReposicao: () => void
  onVerCadastro: () => void
  onEvolucao: () => void
  onReplicar: () => void
  onCopiar: () => void
  onRecortar: () => void
  onPagamento: () => void
  onWhatsApp: () => void
}

export function AgendamentoContextMenu({
  children,
  onConcluir,
  onNovo,
  onEditar,
  onExcluir,
  onConfirmou,
  onDesmarcou,
  onFaltou,
  onReposicao,
  onVerCadastro,
  onEvolucao,
  onReplicar,
  onCopiar,
  onRecortar,
  onPagamento,
  onWhatsApp,
}: AgendamentoContextMenuProps) {
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent className="w-60">
        <ContextMenuGroup>
          <ContextMenuItem onClick={onConcluir}>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            Concluir Agendamento
            <ContextMenuShortcut>F6</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem onClick={onNovo}>
            <Plus className="w-4 h-4" />
            Novo Agendamento
          </ContextMenuItem>
          <ContextMenuItem onClick={onEditar}>
            <PenLine className="w-4 h-4" />
            Alterar agendamento
          </ContextMenuItem>
          <ContextMenuItem
            onClick={onExcluir}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 className="w-4 h-4" />
            Excluir agendamento
          </ContextMenuItem>
        </ContextMenuGroup>

        <ContextMenuSeparator />

        <ContextMenuGroup>
          <ContextMenuItem onClick={onConfirmou}>
            <UserCheck className="w-4 h-4 text-emerald-400" />
            Cliente Confirmou
            <ContextMenuShortcut>F5</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem onClick={onDesmarcou}>
            <UserMinus className="w-4 h-4 text-amber-400" />
            Cliente Desmarcou
            <ContextMenuShortcut>F7</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem onClick={onFaltou}>
            <UserX className="w-4 h-4 text-orange-400" />
            Cliente Faltou
            <ContextMenuShortcut>F8</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem onClick={onReposicao}>
            <RotateCcw className="w-4 h-4 text-blue-400" />
            Marcar como reposição
          </ContextMenuItem>
        </ContextMenuGroup>

        <ContextMenuSeparator />

        <ContextMenuGroup>
          <ContextMenuItem onClick={onVerCadastro}>
            <User className="w-4 h-4" />
            Ver cadastro do cliente
            <ContextMenuShortcut>Ctrl+A</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem onClick={onEvolucao}>
            <ActivitySquare className="w-4 h-4" />
            Evolução
            <ContextMenuShortcut>Ctrl+H</ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuGroup>

        <ContextMenuSeparator />

        <ContextMenuGroup>
          <ContextMenuItem onClick={onReplicar}>
            <RefreshCw className="w-4 h-4" />
            Replicar
            <ContextMenuShortcut>Ctrl+R</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem onClick={onCopiar}>
            <Copy className="w-4 h-4" />
            Copiar
            <ContextMenuShortcut>Ctrl+C</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem onClick={onRecortar}>
            <Scissors className="w-4 h-4" />
            Recortar
            <ContextMenuShortcut>Ctrl+X</ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuGroup>

        <ContextMenuSeparator />

        <ContextMenuGroup>
          <ContextMenuItem onClick={onPagamento}>
            <CreditCard className="w-4 h-4" />
            Pagamento
            <ContextMenuShortcut>Ctrl+P</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem onClick={onWhatsApp}>
            <MessageCircle className="w-4 h-4 text-green-400" />
            Enviar WhatsApp
          </ContextMenuItem>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  )
}
