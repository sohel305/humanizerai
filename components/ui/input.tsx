import * as React from 'react'

import { cn } from '@/lib/utils'

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'bg-[#2D1B4E]/50 backdrop-blur-sm border-4 border-[#FF3AF2] h-14 w-full min-w-0 rounded-full px-6 py-4 text-lg font-bold text-white placeholder:text-white/40 shadow-hard-double transition-all duration-300 outline-none focus:border-[#00F5D4] focus:shadow-glow-base focus:ring-4 focus:ring-[#FF3AF2]/30 focus:ring-offset-2 focus:ring-offset-[#00F5D4] focus:bg-[#2D1B4E] file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}

export { Input }
