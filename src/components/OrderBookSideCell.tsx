import type { OrderBookGroupQty } from '../simulation/matching'
import type { ParticipantGroup } from '../types'
import { ORDER_BOOK_ROW_PX } from '../constants/orderBook'
import { OrderBookGroupLabels } from './OrderBookGroupLabels'

interface Props {
  qty: number
  groups: OrderBookGroupQty[]
  groupById: Map<string, ParticipantGroup>
  side: 'ask' | 'bid'
  qtyClassName: string
}

export function OrderBookSideCell({
  qty,
  groups,
  groupById,
  side,
  qtyClassName,
}: Props) {
  const isAsk = side === 'ask'

  return (
    <td
      className={`overflow-hidden p-0 align-middle ${isAsk ? 'pr-0.5' : 'pl-0.5'}`}
      style={{ height: ORDER_BOOK_ROW_PX, maxHeight: ORDER_BOOK_ROW_PX }}
    >
      <div
        className={`flex h-full items-center gap-0.5 overflow-hidden ${
          isAsk ? 'justify-end' : 'justify-start'
        }`}
        style={{ height: ORDER_BOOK_ROW_PX }}
      >
        {isAsk && (
          <OrderBookGroupLabels groups={groups} groupById={groupById} />
        )}
        <span
          className={`shrink-0 tabular-nums text-right text-[11px] font-medium leading-none ${qtyClassName} ${
            qty > 0 ? '' : 'opacity-0'
          }`}
        >
          {qty > 0 ? qty.toLocaleString() : '0'}
        </span>
        {!isAsk && (
          <OrderBookGroupLabels groups={groups} groupById={groupById} />
        )}
      </div>
    </td>
  )
}
