'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'
import { getTextStats } from '@/lib/utils/word-counter'
import { checkPlagiarism } from '@/app/actions/ai-actions'
import { useToast } from '@/hooks/use-toast'
import { UpgradePrompt } from '../upgrade-prompt'

export default function PlagiarismTab({ userId }: { userId: string }) {
  const [input, setInput] = useState('')
  const [report, setReport] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [limitExceeded, setLimitExceeded] = useState(false)
  const { toast } = useToast()

  const inputStats = getTextStats(input)

  const handleCheck = async () => {
    if (!input.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter some text to check.',
        variant: 'destructive',
      })
      return
    }

    setIsLoading(true)
    setLimitExceeded(false)
    try {
      const result = await checkPlagiarism(userId, input)
      if (result.success) {
        setReport(result.report)
        setLimitExceeded(false)
        toast({
          title: 'Success',
          description: 'Plagiarism check complete.',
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
            description: result.error || 'Failed to check plagiarism.',
            variant: 'destructive',
          })
        }
      }
    } catch (error) {
      console.error('Error checking plagiarism:', error)
      toast({
        title: 'Error',
        description: 'An error occurred while checking plagiarism.',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const getSeverityColor = (score: number) => {
    if (score < 20) return 'text-green-600'
    if (score < 50) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getSeverityBgColor = (score: number) => {
    if (score < 20) return 'bg-green-50 border-green-200'
    if (score < 50) return 'bg-yellow-50 border-yellow-200'
    return 'bg-red-50 border-red-200'
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <label className="text-sm font-semibold text-foreground">
              Text to Check
            </label>
            <span className="text-xs text-muted-foreground">
              {inputStats.words} words
            </span>
          </div>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste text to check for plagiarism..."
            className="min-h-96 resize-none"
          />
        </div>

        <div className="space-y-3">
          {report ? (
            <div className="space-y-4">
              <div className={`p-6 rounded-lg border ${getSeverityBgColor(report.overallScore)}`}>
                <div className="flex items-center gap-3 mb-4">
                  {report.overallScore < 20 ? (
                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                  ) : (
                    <AlertCircle className="w-6 h-6 text-red-600" />
                  )}
                  <div>
                    <p className="text-sm font-semibold">Plagiarism Score</p>
                    <p className={`text-3xl font-bold ${getSeverityColor(report.overallScore)}`}>
                      {report.overallScore}%
                    </p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  {report.overallScore < 20
                    ? 'Your text appears to be original!'
                    : 'Some content matches found. Review recommendations below.'}
                </p>
              </div>

              {report.findings && report.findings.length > 0 && (
                <div>
                  <h4 className="font-semibold text-sm text-foreground mb-2">
                    Findings:
                  </h4>
                  <div className="space-y-2">
                    {report.findings.map((finding: any, idx: number) => (
                      <div
                        key={idx}
                        className="p-3 bg-amber-50 border border-amber-200 rounded-lg"
                      >
                        <p className="text-xs font-semibold text-amber-900">
                          {finding.concern}
                        </p>
                        <p className="text-xs text-amber-800 mt-1 italic">
                          &quot;{finding.text.substring(0, 80)}...&quot;
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {report.recommendations && report.recommendations.length > 0 && (
                <div>
                  <h4 className="font-semibold text-sm text-foreground mb-2">
                    Recommendations:
                  </h4>
                  <ul className="space-y-1">
                    {report.recommendations.map((rec: string, idx: number) => (
                      <li key={idx} className="text-xs text-muted-foreground flex items-start gap-2">
                        <span className="text-blue-600 mt-1">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="h-96 bg-muted/50 rounded-lg border border-dashed border-border flex items-center justify-center">
              <p className="text-sm text-muted-foreground text-center">
                Run a plagiarism check to see results here
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-center">
        <Button
          size="lg"
          onClick={handleCheck}
          disabled={isLoading || !input.trim()}
        >
          {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {isLoading ? 'Checking...' : 'Check Plagiarism'}
        </Button>
      </div>

      <Card className="p-4 bg-blue-50 border-blue-200">
        <h4 className="font-semibold text-sm text-blue-900 mb-2">
          ℹ How it works:
        </h4>
        <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
          <li>Analyzes your text against common patterns and sources</li>
          <li>Identifies potential plagiarism concerns</li>
          <li>Provides actionable recommendations</li>
          <li>Score of 0-20% indicates original content</li>
        </ul>
      </Card>

      {limitExceeded && <UpgradePrompt />}
    </div>
  )
}
