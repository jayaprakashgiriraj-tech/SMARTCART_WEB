interface SmartCartLogoProps {
  className?: string
}

export function SmartCartLogo({ className = 'h-9 w-9' }: SmartCartLogoProps) {
  return (
    <img
      src="/smartcart-logo.svg"
      alt="SmartCart AI Logo"
      className={`${className} shrink-0 object-contain select-none`}
      draggable={false}
    />
  )
}
