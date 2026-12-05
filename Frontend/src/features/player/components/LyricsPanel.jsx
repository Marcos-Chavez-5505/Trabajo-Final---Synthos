import { useLayoutEffect, useRef } from 'react'
import { findActiveLineIndex, usePlayerTime } from '@synthos/shared'

const COLUMN_CLASS = 'mx-auto w-[min(600px,calc(100%_-_32px))] text-center'

function SyncedLines({ lines, onSeekLine }) {
  const { currentTime } = usePlayerTime()
  const containerRef = useRef(null)
  const listRef = useRef(null)
  const lineRefs = useRef([])
  const activeIndex = findActiveLineIndex(lines, currentTime * 1000)

  useLayoutEffect(() => {
    const container = containerRef.current
    const list = listRef.current
    const line = lineRefs.current[Math.max(activeIndex, 0)]
    if (!container || !list || !line) return

    const offset = container.clientHeight / 2 - (line.offsetTop + line.offsetHeight / 2)
    list.style.transform = `translateY(${offset}px)`
  }, [activeIndex, lines])

  return (
    <div ref={containerRef} className="relative min-h-0 flex-1 overflow-hidden">
      <ol
        ref={listRef}
        className={`${COLUMN_CLASS} relative flex flex-col gap-1 transition-transform duration-500 ease-out motion-reduce:transition-none`}
      >
        {lines.map((line, index) => {
          const isActive = index === activeIndex
          const tone = isActive
            ? 'text-(--ds-pink)'
            : 'text-(--ds-light-muted) hover:text-(--ds-lighter)'

          return (
            <li
              key={`${line.timeMs}-${index}`}
              ref={(node) => {
                lineRefs.current[index] = node
              }}
              aria-current={isActive ? 'true' : undefined}
            >
              {onSeekLine ? (
                <button
                  type="button"
                  onClick={() => onSeekLine(line.timeMs / 1000)}
                  className={`Header3 w-full cursor-pointer border-0 bg-transparent p-0 text-center focus-visible:outline-2 focus-visible:outline-offset-2 ${tone}`}
                >
                  {line.text}
                </button>
              ) : (
                <p className={`Header3 ${tone}`}>{line.text}</p>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export default function LyricsPanel({ lyrics, onSeekLine }) {
  if (lyrics.isSynced) {
    return <SyncedLines lines={lyrics.lines} onSeekLine={onSeekLine} />
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className={`${COLUMN_CLASS} flex min-h-full flex-col justify-center gap-4 py-6`}>
        <p className="TextMedium text-(--ds-light-muted)">Letra no sincronizada</p>
        <p className="TextLarge whitespace-pre-line font-bold text-(--ds-lighter)">{lyrics.text}</p>
      </div>
    </div>
  )
}
