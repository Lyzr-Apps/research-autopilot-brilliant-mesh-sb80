'use client'

import { useState, useRef } from 'react'
import { callAIAgent, uploadFiles } from '@/lib/aiAgent'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Loader2, Upload, FileText, X, Sparkles, ClipboardList, BarChart3, MessageSquare, Target, ArrowRight, AlertCircle } from 'lucide-react'

const ORCHESTRATOR_ID = '69a2dc647d10af8965e14aa0'

interface ResearchResponse {
  executive_summary: string
  survey_questions: string
  feedback_analysis: string
  transcript_insights: string
  prioritized_recommendations: string
  impact_scores: string
  next_steps: string
}

interface ResearchWorkspaceProps {
  onResearchComplete: (objective: string, data: ResearchResponse) => void
  sampleMode: boolean
}

const SAMPLE_DATA: ResearchResponse = {
  executive_summary: '## Key Findings\n\n**1. Onboarding friction** is the #1 driver of early churn (42% of users drop off within the first 3 sessions).\n\n**2. Power users** request advanced filtering and bulk actions, indicating product-market fit in the mid-market segment.\n\n**3. Mobile experience** trails desktop satisfaction by 23 NPS points, suggesting immediate investment opportunity.\n\n- Overall satisfaction: 7.2/10\n- Willingness to recommend: 68%\n- Feature completeness perception: 61%',
  survey_questions: '### Screener Questions\n1. How often do you use our product? (Daily / Weekly / Monthly / Rarely)\n2. What is your primary use case?\n\n### Core Experience\n3. On a scale of 1-10, how easy was it to complete your first task?\n4. What feature do you use most frequently?\n5. What is the biggest frustration you experience?\n\n### Feature Discovery\n6. Are there features you discovered late that you wish you knew about sooner?\n7. How would you rate the onboarding experience? (1-5 stars)\n\n### Open-Ended\n8. If you could change one thing about the product, what would it be?\n9. What would make you recommend this product to a colleague?',
  feedback_analysis: '## Sentiment Breakdown\n\n**Positive (58%):** Users praise the intuitive dashboard, fast search, and responsive support team.\n\n**Neutral (24%):** Users find the product adequate but note a lack of advanced customization.\n\n**Negative (18%):** Primary complaints center on:\n- Slow load times on data-heavy views\n- Limited export options (CSV only)\n- No dark mode support\n\n### Top Requested Features\n1. Advanced filtering with saved presets\n2. PDF and Excel export\n3. Dark mode / theme customization\n4. API access for integrations\n5. Bulk editing capabilities',
  transcript_insights: '## Interview Highlights\n\n**User A (Enterprise PM):** "The product is great for basic workflows, but when I need to handle 500+ items, the pagination breaks down. I end up exporting to Excel."\n\n**User B (Startup Founder):** "I love how quickly I can get started. The onboarding wizard was clear. But I hit a wall when trying to set up automations."\n\n**User C (Data Analyst):** "Search is fast and accurate. I just wish I could save my complex filter combinations as presets."\n\n### Common Themes\n- Scalability concerns at higher data volumes\n- Desire for workflow automation\n- Positive sentiment around core UX\n- Need for better collaboration features',
  prioritized_recommendations: '## Prioritized Feature Recommendations\n\n**P0 - Critical (Ship This Quarter)**\n1. **Performance optimization** for large datasets - addresses churn risk\n2. **Onboarding improvements** - interactive tutorial + progress tracking\n\n**P1 - High Priority (Next Quarter)**\n3. **Advanced filtering with saved presets** - top user request\n4. **Multi-format export** (PDF, Excel, CSV)\n\n**P2 - Medium Priority**\n5. **Dark mode** - growing user demand\n6. **Bulk editing** - power user productivity\n\n**P3 - Future Consideration**\n7. **Public API** - enables ecosystem growth\n8. **Workflow automation** - differentiation opportunity',
  impact_scores: '## User Impact Scores\n\n| Recommendation | Impact | Effort | Score |\n|---|---|---|---|\n| Performance optimization | 9/10 | High | 8.5 |\n| Onboarding improvements | 8/10 | Medium | 8.0 |\n| Advanced filtering | 8/10 | Medium | 7.5 |\n| Multi-format export | 7/10 | Low | 7.0 |\n| Dark mode | 6/10 | Low | 6.5 |\n| Bulk editing | 7/10 | Medium | 6.0 |\n| Public API | 8/10 | High | 5.5 |\n| Workflow automation | 9/10 | High | 5.0 |',
  next_steps: '## Recommended Next Steps\n\n1. **Schedule follow-up interviews** with 5 enterprise users to validate performance pain points\n2. **Create a prototype** for the improved onboarding flow and run A/B tests\n3. **Draft PRD** for advanced filtering feature based on user feedback\n4. **Set up analytics tracking** for onboarding completion funnel\n5. **Share findings** with engineering leads and align on Q2 roadmap priorities\n6. **Publish research summary** to Notion for stakeholder visibility'
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1 tracking-tight">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1 tracking-tight">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2 tracking-tight">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm leading-relaxed">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm leading-relaxed">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (line.startsWith('|')) return <p key={i} className="text-sm font-mono leading-relaxed">{line}</p>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

function ResultSection({ title, content, icon }: { title: string; content: string; icon: React.ReactNode }) {
  if (!content) return null
  return (
    <Card className="backdrop-blur-md bg-white/75 border border-white/[0.18] shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold tracking-tight flex items-center gap-2">
          {icon}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {renderMarkdown(content)}
      </CardContent>
    </Card>
  )
}

export default function ResearchWorkspace({ onResearchComplete, sampleMode }: ResearchWorkspaceProps) {
  const [objective, setObjective] = useState('')
  const [segment, setSegment] = useState('')
  const [goals, setGoals] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<ResearchResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const displayData = sampleMode ? SAMPLE_DATA : data

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(prev => [...prev, ...Array.from(e.target.files!)])
    }
  }

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleGenerate = async () => {
    if (!objective.trim()) return
    setLoading(true)
    setError(null)
    try {
      let uploadedAssetIds: string[] = []
      if (files.length > 0) {
        const uploadResult = await uploadFiles(files)
        if (uploadResult.success) {
          uploadedAssetIds = uploadResult.asset_ids
        }
      }
      const message = `Research Objective: ${objective}${segment ? `\nUser Segment: ${segment}` : ''}${goals ? `\nStudy Goals: ${goals}` : ''}`
      const result = await callAIAgent(message, ORCHESTRATOR_ID, {
        assets: uploadedAssetIds.length > 0 ? uploadedAssetIds : undefined
      })
      if (result.success && result.response?.status === 'success') {
        const parsed = result.response.result as ResearchResponse
        setData(parsed)
        onResearchComplete(objective, parsed)
      } else {
        setError(result.response?.message || result.error || 'Research generation failed')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card className="backdrop-blur-md bg-white/75 border border-white/[0.18] shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold tracking-tight flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary/70" />
            Research Configuration
          </CardTitle>
          <p className="text-sm text-muted-foreground leading-relaxed">Define your research objectives and upload any existing data for AI-powered analysis.</p>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="objective" className="font-medium text-sm">Research Objective *</Label>
            <Textarea
              id="objective"
              placeholder="e.g., Understand why new users drop off during onboarding and identify top feature requests from power users..."
              value={sampleMode ? 'Understand onboarding friction and feature gaps for mid-market SaaS product targeting product managers' : objective}
              onChange={(e) => setObjective(e.target.value)}
              rows={3}
              className="resize-none rounded-xl"
              disabled={sampleMode}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="segment" className="font-medium text-sm">User Segment</Label>
              <Input
                id="segment"
                placeholder="e.g., Enterprise PMs, Startup Founders"
                value={sampleMode ? 'Mid-market SaaS Product Managers' : segment}
                onChange={(e) => setSegment(e.target.value)}
                className="rounded-xl"
                disabled={sampleMode}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="goals" className="font-medium text-sm">Study Goals</Label>
              <Input
                id="goals"
                placeholder="e.g., Reduce churn, improve NPS"
                value={sampleMode ? 'Reduce early churn, identify top feature requests, improve NPS' : goals}
                onChange={(e) => setGoals(e.target.value)}
                className="rounded-xl"
                disabled={sampleMode}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="font-medium text-sm">Upload Feedback Data & Transcripts</Label>
            <div
              className="border-2 border-dashed border-border/60 rounded-xl p-6 text-center cursor-pointer hover:border-primary/40 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-8 w-8 mx-auto text-muted-foreground/60 mb-2" />
              <p className="text-sm text-muted-foreground">Click to upload CSV, PDF, TXT, or DOCX files</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Feedback exports, interview transcripts, survey results</p>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".csv,.pdf,.txt,.docx,.xlsx"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
            {files.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {files.map((file, i) => (
                  <Badge key={i} variant="secondary" className="gap-1 px-3 py-1.5 rounded-lg">
                    <FileText className="h-3 w-3" />
                    {file.name}
                    <button onClick={() => removeFile(i)} className="ml-1 hover:text-destructive">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>
          {error && (
            <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-xl text-sm">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}
          <Button
            onClick={handleGenerate}
            disabled={loading || (!objective.trim() && !sampleMode)}
            className="w-full rounded-xl h-11 font-medium"
          >
            {loading ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Generating Research Package...</>
            ) : (
              <><Sparkles className="mr-2 h-4 w-4" />Generate Research Package</>
            )}
          </Button>
        </CardContent>
      </Card>

      {displayData && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="default" className="rounded-lg">Research Complete</Badge>
            <span className="text-sm text-muted-foreground">7 sections generated</span>
          </div>
          <ResultSection
            title="Executive Summary"
            content={displayData?.executive_summary ?? ''}
            icon={<Sparkles className="h-4 w-4 text-primary/70" />}
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ResultSection
              title="Survey Questions"
              content={displayData?.survey_questions ?? ''}
              icon={<ClipboardList className="h-4 w-4 text-primary/70" />}
            />
            <ResultSection
              title="Feedback Analysis"
              content={displayData?.feedback_analysis ?? ''}
              icon={<BarChart3 className="h-4 w-4 text-primary/70" />}
            />
          </div>
          <ResultSection
            title="Transcript Insights"
            content={displayData?.transcript_insights ?? ''}
            icon={<MessageSquare className="h-4 w-4 text-primary/70" />}
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ResultSection
              title="Prioritized Recommendations"
              content={displayData?.prioritized_recommendations ?? ''}
              icon={<Target className="h-4 w-4 text-primary/70" />}
            />
            <ResultSection
              title="Impact Scores"
              content={displayData?.impact_scores ?? ''}
              icon={<BarChart3 className="h-4 w-4 text-primary/70" />}
            />
          </div>
          <ResultSection
            title="Next Steps"
            content={displayData?.next_steps ?? ''}
            icon={<ArrowRight className="h-4 w-4 text-primary/70" />}
          />
        </div>
      )}

      {!displayData && !loading && (
        <div className="text-center py-16">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-muted/50 mb-4">
            <Sparkles className="h-7 w-7 text-muted-foreground/50" />
          </div>
          <h3 className="text-lg font-semibold tracking-tight mb-2">Ready to Generate Insights</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
            Define your research objective above and optionally upload feedback data or interview transcripts. The AI will generate a comprehensive research package.
          </p>
        </div>
      )}
    </div>
  )
}