'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

interface GraficoDorProps {
  evolucoes: any[]
}

export function GraficoDor({ evolucoes }: GraficoDorProps) {
  const data = evolucoes
    .filter(e => e.intensidade_dor_antes != null)
    .slice(0, 10)
    .reverse()
    .map(e => ({
      data: new Date(e.data_sessao).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
      antes: e.intensidade_dor_antes,
      depois: e.intensidade_dor_depois,
    }))

  const ultimaDor = evolucoes[0]?.intensidade_dor_depois ?? evolucoes[0]?.intensidade_dor_antes
  const primeiraDor = [...evolucoes].reverse()[0]?.intensidade_dor_antes
  const melhora = primeiraDor && ultimaDor ? Math.round(((primeiraDor - ultimaDor) / primeiraDor) * 100) : null

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold">Evolução da Dor</CardTitle>
          <span className="text-[10px] text-muted-foreground">Escala EVA (0-10)</span>
        </div>
      </CardHeader>
      <CardContent>
        {data.length > 0 ? (
          <>
            <ResponsiveContainer width="100%" height={130}>
              <LineChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="data" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 10]} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '11px',
                  }}
                />
                <Line type="monotone" dataKey="antes" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3 }} name="Antes" />
                <Line type="monotone" dataKey="depois" stroke="hsl(var(--secondary))" strokeWidth={2} dot={{ r: 3 }} name="Depois" />
              </LineChart>
            </ResponsiveContainer>
            {melhora !== null && melhora > 0 && (
              <div className="mt-2 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Melhora acumulada</span>
                <span className="text-emerald-400 font-semibold">-{melhora}% da dor</span>
              </div>
            )}
          </>
        ) : (
          <div className="h-32 flex items-center justify-center text-xs text-muted-foreground">
            Sem dados de dor registrados
          </div>
        )}
      </CardContent>
    </Card>
  )
}
