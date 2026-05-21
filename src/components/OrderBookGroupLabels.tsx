import type { OrderBookGroupQty } from '../simulation/matching'
import type { ParticipantGroup } from '../types'

interface Props {
  groups: OrderBookGroupQty[]
  groupById: Map<string, ParticipantGroup>
}

export function OrderBookGroupLabels({ groups, groupById }: Props) {
  if (groups.length === 0) return null

  return (
    <span className="inline-flex max-w-full items-center gap-1 overflow-hidden">
      {groups.map((g) => {
        const meta = groupById.get(g.groupId)
        return (
          <span
            key={g.groupId}
            className="inline-flex max-w-[4.5rem] shrink-0 items-center gap-0.5 overflow-hidden text-[9px] leading-none"
            title={meta?.name}
          >
            <span
              className="inline-block h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: meta?.color ?? '#64748b' }}
            />
            <span className="truncate text-slate-400">{meta?.name ?? '—'}</span>
          </span>
        )
      })}
    </span>
  )
}
