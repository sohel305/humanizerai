import * as React from 'react'

import { cn } from '@/lib/utils'

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'bg-[#2D1B4E]/50 backdrop-blur-sm border-4 border-[#00F5D4] min-h-32 w-full rounded-2xl px-6 py-4 text-lg font-bold text-white placeholder:text-white/40 shadow-hard-double transition-all duration-300 outline-none focus:border-[#FF3AF2] focus:shadow-glow-base focus:ring-4 focus:ring-[#00F5D4]/30 focus:ring-offset-2 focus:ring-offset-[#FF3AF2] focus:bg-[#2D1B4E] disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }
