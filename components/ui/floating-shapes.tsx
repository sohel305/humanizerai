'use client'

import React from 'react'
import { Sparkles, Star, Zap, Circle, Square, Heart, Flame } from 'lucide-react'

interface ShapeItem {
  id: number
  type: 'star' | 'sparkle' | 'zap' | 'circle' | 'square' | 'heart' | 'flame' | 'emoji'
  emoji?: string
  top: string
  left: string
  size: string
  color: string
  animation: 'animate-float' | 'animate-float-reverse' | 'animate-wiggle' | 'animate-spin-slow' | 'animate-bounce-subtle' | 'animate-pulse-glow'
  delay?: string
  rotate?: string
}

const DEFAULT_SHAPES: ShapeItem[] = [
  { id: 1, type: 'sparkle', top: '10%', left: '5%', size: 'h-12 w-12', color: 'text-[#FF3AF2]', animation: 'animate-float', rotate: 'rotate-12' },
  { id: 2, type: 'emoji', emoji: '🚀', top: '15%', left: '88%', size: 'text-6xl', color: '', animation: 'animate-float-reverse', rotate: '-rotate-12' },
  { id: 3, type: 'zap', top: '35%', left: '8%', size: 'h-10 w-10', color: 'text-[#FFE600]', animation: 'animate-wiggle', rotate: 'rotate-45' },
  { id: 4, type: 'star', top: '45%', left: '92%', size: 'h-16 w-16', color: 'text-[#00F5D4]', animation: 'animate-spin-slow', rotate: 'rotate-0' },
  { id: 5, type: 'emoji', emoji: '✨', top: '65%', left: '6%', size: 'text-5xl', color: '', animation: 'animate-bounce-subtle', rotate: 'rotate-6' },
  { id: 6, type: 'circle', top: '75%', left: '85%', size: 'h-8 w-8', color: 'text-[#FF6B35]', animation: 'animate-float', rotate: 'rotate-0' },
  { id: 7, type: 'emoji', emoji: '⚡', top: '85%', left: '15%', size: 'text-6xl', color: '', animation: 'animate-wiggle', rotate: '-rotate-6' },
  { id: 8, type: 'square', top: '25%', left: '78%', size: 'h-10 w-10', color: 'text-[#7B2FFF]', animation: 'animate-float-reverse', rotate: 'rotate-12' },
  { id: 9, type: 'flame', top: '90%', left: '80%', size: 'h-14 w-14', color: 'text-[#FF3AF2]', animation: 'animate-pulse-glow', rotate: '-rotate-12' },
  { id: 10, type: 'emoji', emoji: '💫', top: '5%', left: '50%', size: 'text-5xl', color: '', animation: 'animate-float', rotate: 'rotate-12' },
]

interface FloatingShapesProps {
  shapes?: ShapeItem[]
  className?: string
}

export function FloatingShapes({ shapes = DEFAULT_SHAPES, className = '' }: FloatingShapesProps) {
  return (
    <div className={`absolute inset-0 pointer-events-none overflow-hidden z-20 ${className}`} aria-hidden="true">
      {shapes.map((item) => {
        const renderIcon = () => {
          if (item.type === 'emoji') {
            return <span className={`${item.size} select-none drop-shadow-[0_0_15px_rgba(255,58,242,0.6)]`}>{item.emoji}</span>
          }
          const iconProps = { className: `${item.size} ${item.color} stroke-[2.5px] drop-shadow-[0_0_12px_currentColor]` }
          switch (item.type) {
            case 'star': return <Star {...iconProps} fill="currentColor" />
            case 'sparkle': return <Sparkles {...iconProps} />
            case 'zap': return <Zap {...iconProps} fill="currentColor" />
            case 'circle': return <Circle {...iconProps} className={`${iconProps.className} rounded-full border-4 border-current`} />
            case 'square': return <Square {...iconProps} className={`${iconProps.className} rounded-xl border-4 border-current`} />
            case 'heart': return <Heart {...iconProps} fill="currentColor" />
            case 'flame': return <Flame {...iconProps} fill="currentColor" />
            default: return <Sparkles {...iconProps} />
          }
        }

        return (
          <div
            key={item.id}
            className={`absolute ${item.animation} ${item.rotate || ''} transition-transform duration-500`}
            style={{
              top: item.top,
              left: item.left,
              animationDelay: item.delay || '0s',
            }}
          >
            {renderIcon()}
          </div>
        )
      })}
    </div>
  )
}
