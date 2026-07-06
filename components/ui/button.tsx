import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-3 whitespace-nowrap rounded-full font-black uppercase tracking-widest transition-all duration-300 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-5 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-4 focus-visible:ring-[#FF3AF2] focus-visible:ring-offset-4 focus-visible:ring-offset-[#00F5D4] select-none cursor-pointer",
  {
    variants: {
      variant: {
        default:
          'bg-gradient-to-r from-[#FF3AF2] via-[#7B2FFF] to-[#00F5D4] animate-gradient-shift text-white border-4 border-[#FFE600] shadow-glow-base shadow-hard-double hover:scale-110 hover:shadow-glow-lg active:scale-95 active:shadow-none',
        neon:
          'bg-gradient-to-r from-[#FF3AF2] via-[#7B2FFF] to-[#00F5D4] animate-gradient-shift text-white border-4 border-[#FFE600] shadow-glow-base shadow-hard-double hover:scale-110 hover:shadow-glow-lg active:scale-95 active:shadow-none',
        dopamine:
          'bg-[#FF3AF2] text-white border-4 border-[#00F5D4] shadow-hard-double hover:scale-105 active:scale-95',
        destructive:
          'bg-[#FF6B35] text-white border-4 border-[#FFE600] shadow-hard-double hover:bg-[#FF3AF2] hover:scale-105 active:scale-95',
        outline:
          'bg-[#2D1B4E]/60 backdrop-blur-sm text-white border-4 border-[#FF3AF2] shadow-hard-double hover:-translate-x-1 hover:-translate-y-1 hover:shadow-hard-triple hover:scale-105 hover:bg-[#2D1B4E] active:translate-x-0 active:translate-y-0 active:scale-95 active:shadow-none',
        secondary:
          'bg-transparent text-[#00F5D4] border-4 border-dashed border-[#00F5D4] hover:bg-[#00F5D4] hover:text-[#0D0D1A] hover:border-solid hover:scale-105 active:scale-95 hover:shadow-glow-base',
        ghost:
          'bg-transparent text-white underline underline-offset-8 decoration-[#FF3AF2] decoration-4 hover:bg-[#FF3AF2]/20 hover:scale-105 active:scale-95',
        link: 'text-[#00F5D4] underline-offset-8 underline decoration-4 decoration-[#FF3AF2] hover:text-[#FF3AF2] hover:scale-105',
      },
      size: {
        default: 'h-14 px-10 py-3 text-lg',
        sm: 'h-10 px-6 py-2 text-sm',
        lg: 'h-16 px-12 py-4 text-xl',
        icon: 'size-14',
        'icon-sm': 'size-10',
        'icon-lg': 'size-16',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export interface ButtonProps
  extends React.ComponentProps<'button'>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : 'button'

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
