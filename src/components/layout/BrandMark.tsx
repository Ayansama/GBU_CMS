type BrandMarkProps = { className?: string }

export function BrandMark({ className = 'h-9 w-9' }: BrandMarkProps) {
  return <img src="/gbu-logo.png" alt="Gautam Buddha University" className={`shrink-0 object-contain ${className}`} />
}
