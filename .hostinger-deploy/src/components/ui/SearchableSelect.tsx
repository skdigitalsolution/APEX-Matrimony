import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { ChevronDown, Search, Check } from 'lucide-react'
import type { Language } from '../../i18n/context'

export type SearchableOption = {
  id: string
  en: string
  mr: string
}

type SearchableSelectProps = {
  id: string
  name: string
  value: string
  options: SearchableOption[]
  language: Language
  placeholder: string
  searchPlaceholder: string
  emptyLabel: string
  disabled?: boolean
  disabledPlaceholder?: string
  invalid?: boolean
  describedBy?: string
  onChange: (id: string) => void
  onBlur?: () => void
}

/** Accessible searchable dropdown matching .form-control styling and supporting bilingual search. */
export function SearchableSelect({
  id,
  name,
  value,
  options,
  language,
  placeholder,
  searchPlaceholder,
  emptyLabel,
  disabled = false,
  disabledPlaceholder,
  invalid = false,
  describedBy,
  onChange,
  onBlur,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const listboxId = useId()

  const selected = useMemo(() => options.find(item => item.id === value) ?? null, [options, value])

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase()
    if (!q) return options
    return options.filter(item =>
      item.en.toLocaleLowerCase().includes(q) ||
      item.mr.toLocaleLowerCase().includes(q),
    )
  }, [options, query])

  const clampedIndex = filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : -1

  useEffect(() => {
    if (!open) return
    const handleOutside = (event: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false)
        setQuery('')
        onBlur?.()
      }
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('touchstart', handleOutside)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('touchstart', handleOutside)
    }
  }, [open, onBlur])

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => searchRef.current?.focus())
    }
  }, [open])

  function selectOption(optionId: string) {
    onChange(optionId)
    setOpen(false)
    setQuery('')
    requestAnimationFrame(() => triggerRef.current?.focus())
  }

  function toggle() {
    if (disabled) return
    if (open) {
      setOpen(false)
      setQuery('')
      onBlur?.()
    } else {
      const idx = options.findIndex(item => item.id === value)
      setActiveIndex(idx >= 0 ? idx : 0)
      setOpen(true)
    }
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (!open) {
        const idx = options.findIndex(item => item.id === value)
        setActiveIndex(idx >= 0 ? idx : 0)
        setOpen(true)
      }
    }
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      setOpen(false)
      setQuery('')
      triggerRef.current?.focus()
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (filtered.length > 0) setActiveIndex(prev => (prev + 1) % filtered.length)
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (filtered.length > 0) setActiveIndex(prev => (prev - 1 + filtered.length) % filtered.length)
      return
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      if (clampedIndex >= 0 && filtered[clampedIndex]) {
        selectOption(filtered[clampedIndex].id)
      }
    }
  }

  const displayLabel = disabled
    ? (disabledPlaceholder ?? placeholder)
    : selected
      ? selected[language]
      : placeholder

  return (
    <div ref={rootRef} className="relative" data-field={name}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onClick={toggle}
        onKeyDown={handleTriggerKeyDown}
        className={`form-control flex items-center justify-between gap-2 text-left ${!selected || disabled ? 'text-secondary' : 'text-ink'}`}
      >
        <span className="truncate">{displayLabel}</span>
        <ChevronDown size={16} aria-hidden="true" className={`shrink-0 text-secondary transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && !disabled && (
        <div className="absolute left-0 right-0 top-full z-30 mt-1 overflow-hidden rounded-md border border-[#ded4c5] bg-[#fffdfa] shadow-lg">
          <div className="flex items-center gap-2 border-b border-[#e7dbd0] bg-[#fff9f1] px-3 py-2">
            <Search size={15} aria-hidden="true" className="shrink-0 text-secondary" />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={event => {
                setQuery(event.target.value)
                setActiveIndex(0)
              }}
              onKeyDown={handleSearchKeyDown}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-secondary"
            />
          </div>
          <ul
            id={listboxId}
            role="listbox"
            aria-label={placeholder}
            className="max-h-56 overflow-y-auto py-1"
          >
            {filtered.length === 0 ? (
              <li className="px-3 py-2.5 text-sm text-secondary">{emptyLabel}</li>
            ) : (
              filtered.map((option, index) => {
                const isSelected = option.id === value
                const isHighlighted = index === clampedIndex
                return (
                  <li
                    key={option.id}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIndex(index)}
                    onMouseDown={event => {
                      event.preventDefault()
                      selectOption(option.id)
                    }}
                    className={`flex min-h-11 cursor-pointer items-center justify-between gap-2 px-3 py-2 text-sm ${isHighlighted ? 'bg-beige/70 text-primary' : 'text-ink'} ${isSelected ? 'font-semibold' : ''}`}
                  >
                    <span>{option[language]}</span>
                    {isSelected && <Check size={15} aria-hidden="true" className="shrink-0 text-primary" />}
                  </li>
                )
              })
            )}
          </ul>
        </div>
      )}
    </div>
  )
}
