import type { OrderBookGroupQty } from '../simulation/matching'
import type { ParticipantGroup } from '../types'

interface Props {
  groups: OrderBookGroupQty[]
  groupById: Map<string, ParticipantGroup>
  align: 'left' | 'right'
}

export function OrderBookGroupLabels({ groups, groupById, align }: Props) {
  if (groups.length === 0) return null

  return (
    <div
      className={`mt-0.5 space-y-0.5 text-[9px] leading-tight ${
        align === 'right' ? 'text-right' : 'text-left'
      }`}
    >
      {groups.map((g) => {
        const meta = groupById.get(g.groupId)
        return (
          <div
            key={g.groupId}
            className={`flex items-center gap-0.5 ${
              align === 'right' ? 'justify-end' : 'justify-start'
            }`}
            title={meta?.name}
          >
            <span
              className="inline-block h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: meta?.color ?? '#64748b' }}
            />
            <span className="truncate max-w-[4.5rem] text-slate-400">
              {meta?.name ?? '—'}
            </span>
            <span className="tabular-nums text-slate-500">{g.qty.toLocaleString()}</span>
          </div>
        )
      })}
    </div>
  )
}
