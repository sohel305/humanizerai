'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Copy, Download, Loader2, Sparkles } from 'lucide-react'
import { ShinyButton } from '@/components/ui/shiny-button'
import { getTextStats } from '@/lib/utils/word-counter'
import { changeTone } from '@/app/actions/ai-actions'
import { useToast } from '@/hooks/use-toast'
import { UpgradePrompt } from '../upgrade-prompt'

const TONE_OPTIONS = [
  { value: 'professional', label: 'Professional' },
  { value: 'casual', label: 'Casual & Friendly' },
  { value: 'academic', label: 'Academic' },
  { value: 'humorous', label: 'Humorous' },
  { value: 'formal', label: 'Formal & Official' },
  { value: 'creative', label: 'Creative & Artistic' },
]

export default function ToneTab({ userId }: { userId: string }) {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [selectedTone, setSelectedTone] = useState('professional')
  const [isLoading, setIsLoading] = useState(false)
  const [limitExceeded, setLimitExceeded] = useState(false)
  const { toast } = useToast()

  const inputStats = getTextStats(input)
  const outputStats = getTextStats(output)

  const handleChangeTone = async () => {
    if (inputStats.words > 270) {
      toast({
        title: 'Word Limit Exceeded',
        description: `Free tier limit: 270 words. You're at ${inputStats.words} words.`,
        variant: 'destructive',
      })
      return
    }

    (window as any).umami?.track('humanize-clicked', { mode: 'tone', selectedTone });

    if (!input.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter some text.',
        variant: 'destructive',
      })
      return
    }

    setIsLoading(true)
    setLimitExceeded(false)
    try {
      const result = await changeTone(userId, input, selectedTone)
      if (result.success) {
        setOutput(result.output)
        setLimitExceeded(false)
        toast({
          title: 'Success',
          description: `Adjusted text to ${selectedTone} tone.`,
        })
        (window as any).umami?.track('humanize-success', { mode: 'tone', selectedTone, words: inputStats.words });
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
            description: result.error || 'Failed to change tone.',
            variant: 'destructive',
          })
        }
        (window as any).umami?.track('humanize-error', { mode: 'tone', error: result.error, isLimitError });
      }
    } catch (error) {
      console.error('Error changing tone:', error)
      toast({
        title: 'Error',
        description: 'An error occurred while changing the tone.',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(output)
    (window as any).umami?.track('copy-to-clipboard', { mode: 'tone' });
    toast({
      title: 'Copied!',
      description: 'Output copied to clipboard.',
    })
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <label className="text-sm font-semibold text-foreground">
              Input Text
            </label>
            <span className={`text-xs ${inputStats.words > 270 ? 'text-red-500 font-bold' : 'text-muted-foreground'}`}>
              {inputStats.words} words
            </span>
          </div>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste text to adjust the tone..."
            className={`min-h-96 resize-none ${inputStats.words > 270 ? 'border-red-500 focus-visible:ring-red-500' : ''}`}
          />
          {inputStats.words > 270 && (
            <p className="text-sm font-semibold text-red-500 mt-1">
              Free tier limit: 270 words. You're at {inputStats.words} words.
            </p>
          )}
        </div>

        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <label className="text-sm font-semibold text-foreground">
              Adjusted Output
            </label>
            <span className="text-xs text-muted-foreground">
              {outputStats.words} words
            </span>
          </div>
          <Textarea
            value={output}
            readOnly
            placeholder="Rewritten text with new tone will appear here..."
            className="min-h-96 resize-none bg-muted/50"
          />
          {output && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleCopy}
              className="w-full"
            >
              <Copy className="w-4 h-4 mr-2" />
              Copy Text
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
        <div className="w-full sm:w-auto">
          <Select value={selectedTone} onValueChange={setSelectedTone}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Select tone" />
            </SelectTrigger>
            <SelectContent>
              {TONE_OPTIONS.map((tone) => (
                <SelectItem key={tone.value} value={tone.value}>
                  {tone.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <ShinyButton
          onClick={handleChangeTone}
          disabled={isLoading || !input.trim() || inputStats.words > 270}
          className="w-full sm:w-auto"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Adjusting...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Adjust Tone
            </>
          )}
        </ShinyButton>
      </div>

      <Card className="p-4 bg-blue-50 border-blue-200">
        <h4 className="font-semibold text-sm text-blue-900 mb-3">
          Available Tones:
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {TONE_OPTIONS.map((tone) => (
            <div key={tone.value} className="text-sm text-blue-800">
              • {tone.label}
            </div>
          ))}
        </div>
      </Card>

      {limitExceeded && <UpgradePrompt />}
    </div>
  )
}
