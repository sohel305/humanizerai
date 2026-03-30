'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Copy, Download, Loader2 } from 'lucide-react'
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
            <span className="text-xs text-muted-foreground">
              {inputStats.words} words • {inputStats.characters} characters
            </span>
          </div>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste text you want to paraphrase..."
            className="min-h-96 resize-none"
          />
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

      <div className="flex justify-center">
        <Button
          size="lg"
          onClick={handleParaphrase}
          disabled={isLoading || !input.trim()}
        >
          {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {isLoading ? 'Paraphrasing...' : 'Paraphrase Text'}
        </Button>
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
