import { cn } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'

interface MetricCardProps {
  title: string
  value: string
  delta?: string
  deltaPositive?: boolean
  icon?: React.ReactNode
  className?: string
}

export function MetricCard({ title, value, delta, deltaPositive, icon, className }: MetricCardProps) {
  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            {delta && (
              <p className={cn('text-xs font-medium', deltaPositive ? 'text-emerald-400' : 'text-muted-foreground')}>
                {delta}
              </p>
            )}
            <p className="text-sm text-muted-foreground">{title}</p>
          </div>
          {icon && (
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 text-primary">
              {icon}
            </div>
          )}
        </div>
        <p className="text-3xl font-bold mt-2 tracking-tight">{value}</p>
      </CardContent>
    </Card>
  )
}
