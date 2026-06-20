'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Copy, Download, Loader2, Sparkles } from 'lucide-react'
import { ShinyButton } from '@/components/ui/shiny-button'
import { getTextStats } from '@/lib/utils/word-counter'
import { paraphraseText } from '@/app/actions/ai-actions'
import { useToast } from '@/hooks/use-toast'
import { UpgradePrompt } from '../upgrade-prompt'

export default function ParaphraseTab({ userId }: { userId: string }) {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [limitExceeded, setLimitExceeded] = useState(false)
  const { toast } = useToast()

  const inputStats = getTextStats(input)
  const outputStats = getTextStats(output)

  const handleParaphrase = async () => {
    if (inputStats.words > 270) {
      toast({
        title: 'Word Limit Exceeded',
        description: `Free tier limit: 270 words. You're at ${inputStats.words} words.`,
        variant: 'destructive',
      })
      return
    }

    (window as any).umami?.track('humanize-clicked', { mode: 'paraphrase' });

    if (!input.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter some text to paraphrase.',
        variant: 'destructive',
      })
      return
    }

    setIsLoading(true)
    setLimitExceeded(false)
    try {
      const result = await paraphraseText(userId, input)
      if (result.success) {
        setOutput(result.output)
        setLimitExceeded(false)
        toast({
          title: 'Success',
          description: `Paraphrased ${result.wordsConsumed} words.`,
        })
        (window as any).umami?.track('humanize-success', { mode: 'paraphrase', words: inputStats.words });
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
            description: result.error || 'Failed to paraphrase text.',
            variant: 'destructive',
          })
        }
        (window as any).umami?.track('humanize-error', { mode: 'paraphrase', error: result.error, isLimitError });
      }
    } catch (error) {
      console.error('Error paraphrasing text:', error)
      toast({
        title: 'Error',
        description: 'An error occurred while paraphrasing the text.',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(output)
    (window as any).umami?.track('copy-to-clipboard', { mode: 'paraphrase' });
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
    element.setAttribute('download', 'paraphrased-text.txt')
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
              Input Text
            </label>
            <span className={`text-xs ${inputStats.words > 270 ? 'text-red-500 font-bold' : 'text-muted-foreground'}`}>
              {inputStats.words} words • {inputStats.characters} characters
            </span>
          </div>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste text you want to paraphrase..."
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
              Paraphrased Output
            </label>
            <span className="text-xs text-muted-foreground">
              {outputStats.words} words • {outputStats.characters} characters
            </span>
          </div>
          <Textarea
            value={output}
            readOnly
            placeholder="Your paraphrased text will appear here..."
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

          <div className="flex justify-center pt-2">
            <ShinyButton
              onClick={handleParaphrase}
              disabled={isLoading || !input.trim() || inputStats.words > 270}
              className="w-full sm:w-auto"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Paraphrasing...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Paraphrase Text
                </>
              )}
            </ShinyButton>
          </div>

      <Card className="p-4 bg-blue-50 border-blue-200">
        <h4 className="font-semibold text-sm text-blue-900 mb-2">
          💡 Perfect for:
        </h4>
        <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
          <li>Rewriting without changing meaning</li>
          <li>Avoiding plagiarism concerns</li>
          <li>Creating alternative versions</li>
        </ul>
      </Card>

      {limitExceeded && <UpgradePrompt />}
    </div>
  )
}
