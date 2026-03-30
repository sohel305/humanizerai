'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Copy, Download, Loader2 } from 'lucide-react'
import { getTextStats } from '@/lib/utils/word-counter'
import { optimizeCopy } from '@/app/actions/ai-actions'
import { useToast } from '@/hooks/use-toast'
import { UpgradePrompt } from '../upgrade-prompt'

export default function CopyOptimizerTab({ userId }: { userId: string }) {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [limitExceeded, setLimitExceeded] = useState(false)
  const { toast } = useToast()

  const inputStats = getTextStats(input)
  const outputStats = getTextStats(output)

  const handleOptimize = async () => {
    if (!input.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter some text to optimize.',
        variant: 'destructive',
      })
      return
    }

    setIsLoading(true)
    setLimitExceeded(false)
    try {
      const result = await optimizeCopy(userId, input)
      if (result.success) {
        setOutput(result.output)
        setLimitExceeded(false)
        toast({
          title: 'Success',
          description: `Optimized ${result.wordsConsumed} words.`,
        })
      } else {
        const isLimitError = result.error?.includes('Insufficient word limit')
        setLimitExceeded(isLimitError || false)
        
        if (isLimitError) {
          toast({
            title: 'Word Limit Exceeded',
            description: result.error || 'You have reached your monthly word limit.',
            variant: 'destructive',
          })
        } else {
          toast({
            title: 'Error',
            description: result.error || 'Failed to optimize copy.',
            variant: 'destructive',
          })
        }
      }
    } catch (error) {
      console.error('Error optimizing copy:', error)
      toast({
        title: 'Error',
        description: 'An error occurred while optimizing the copy.',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(output)
    toast({
      title: 'Copied!',
      description: 'Output copied to clipboard.',
    })
  }

  const handleDownload = () => {
    const element = document.createElement('a')
    element.setAttribute(
      'href',
      'data:text/plain;charset=utf-8,' + encodeURIComponent(output)
    )
    element.setAttribute('download', 'optimized-copy.txt')
    element.style.display = 'none'
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <label className="text-sm font-semibold text-foreground">
              Original Copy
            </label>
            <span className="text-xs text-muted-foreground">
              {inputStats.words} words
            </span>
          </div>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste your copy here to optimize for conversion..."
            className="min-h-96 resize-none"
          />
        </div>

        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <label className="text-sm font-semibold text-foreground">
              Optimized Copy
            </label>
            <span className="text-xs text-muted-foreground">
              {outputStats.words} words
            </span>
          </div>
          <Textarea
            value={output}
            readOnly
            placeholder="Optimized copy will appear here..."
            className="min-h-96 resize-none bg-muted/50"
          />
          {output && (
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={handleCopy}
                className="flex-1"
              >
                <Copy className="w-4 h-4 mr-2" />
                Copy
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleDownload}
                className="flex-1"
              >
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-center">
        <Button
          size="lg"
          onClick={handleOptimize}
          disabled={isLoading || !input.trim()}
        >
          {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {isLoading ? 'Optimizing...' : 'Optimize Copy'}
        </Button>
      </div>

      <Card className="p-4 bg-blue-50 border-blue-200">
        <h4 className="font-semibold text-sm text-blue-900 mb-2">
          🎯 Optimization Focus:
        </h4>
        <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
          <li>Clarity and directness</li>
          <li>Persuasive language and CTAs</li>
          <li>Emotional resonance</li>
          <li>Reader engagement</li>
        </ul>
      </Card>

      {limitExceeded && <UpgradePrompt />}
    </div>
  )
}
