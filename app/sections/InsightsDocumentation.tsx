'use client'

import { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Loader2, BookOpen, GitBranch, Link2, Database, CheckCircle, AlertCircle, FileText, ExternalLink, Tag } from 'lucide-react'

const DOC_SYNC_AGENT_ID = '69a2dc84d6637621a35735e9'

interface DocSyncResponse {
  notion_page_summary: string
  github_issues_created: string
  tracking_links: string
  metadata: string
  sync_status: string
}

interface ResearchData {
  executive_summary: string
  survey_questions: string
  feedback_analysis: string
  transcript_insights: string
  prioritized_recommendations: string
  impact_scores: string
  next_steps: string
}

interface InsightsDocumentationProps {
  researchData: ResearchData | null
  researchObjective: string
  sampleMode: boolean
}

const SAMPLE_DATA: DocSyncResponse = {
  notion_page_summary: '## Notion Page Created\n\n**Page Title:** User Research Report - Onboarding & Feature Gaps Analysis\n\n**Sections Created:**\n- Executive Summary with key findings\n- Survey Questions (9 questions across 4 categories)\n- Feedback Analysis with sentiment breakdown\n- Transcript Insights from 3 user interviews\n- Prioritized Recommendations (P0-P3)\n- Impact Scores matrix\n- Next Steps action items\n\n**Workspace:** Product Research Hub\n**Last Updated:** Just now',
  github_issues_created: '## GitHub Issues Created\n\n1. **[P0] Performance optimization for large datasets** #142\n   - Labels: `priority:critical`, `type:performance`, `user-research`\n   - Assignee: Engineering Lead\n   - Milestone: Q2 2025\n\n2. **[P0] Improve onboarding flow with interactive tutorial** #143\n   - Labels: `priority:critical`, `type:ux`, `user-research`\n   - Milestone: Q2 2025\n\n3. **[P1] Advanced filtering with saved presets** #144\n   - Labels: `priority:high`, `type:feature`, `user-research`\n   - Milestone: Q3 2025\n\n4. **[P1] Multi-format export (PDF, Excel)** #145\n   - Labels: `priority:high`, `type:feature`, `user-research`\n   - Milestone: Q3 2025\n\n5. **[P2] Dark mode support** #146\n   - Labels: `priority:medium`, `type:feature`, `user-research`',
  tracking_links: '## Tracking Links\n\n- **Notion Research Report:** https://notion.so/workspace/research-report-2025\n- **GitHub Project Board:** https://github.com/org/product/projects/12\n- **Issue #142:** https://github.com/org/product/issues/142\n- **Issue #143:** https://github.com/org/product/issues/143\n- **Issue #144:** https://github.com/org/product/issues/144\n- **Issue #145:** https://github.com/org/product/issues/145\n- **Issue #146:** https://github.com/org/product/issues/146',
  metadata: '## Research Metadata\n\n- **Research Date:** February 28, 2025\n- **Methodology:** Mixed methods (survey + interviews)\n- **Participants:** 3 interviews, 47 survey responses\n- **Confidence Level:** High (consistent themes across methods)\n- **Research Lead:** Product Manager\n- **Report Version:** 1.0',
  sync_status: 'All documentation synced successfully. Notion page created with full research report. 5 GitHub issues created with appropriate labels, priorities, and milestones assigned.'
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

export default function InsightsDocumentation({ researchData, researchObjective, sampleMode }: InsightsDocumentationProps) {
  const [notionPage, setNotionPage] = useState('')
  const [githubRepo, setGithubRepo] = useState('')
  const [customLabels, setCustomLabels] = useState('')
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<DocSyncResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  const displayData = sampleMode ? SAMPLE_DATA : data
  const hasResearch = researchData !== null || sampleMode

  const handlePublish = async () => {
    setLoading(true)
    setError(null)
    try {
      const researchContent = researchData
        ? `Research Objective: ${researchObjective}\n\nExecutive Summary:\n${researchData.executive_summary ?? ''}\n\nSurvey Questions:\n${researchData.survey_questions ?? ''}\n\nFeedback Analysis:\n${researchData.feedback_analysis ?? ''}\n\nTranscript Insights:\n${researchData.transcript_insights ?? ''}\n\nPrioritized Recommendations:\n${researchData.prioritized_recommendations ?? ''}\n\nImpact Scores:\n${researchData.impact_scores ?? ''}\n\nNext Steps:\n${researchData.next_steps ?? ''}`
        : `Research Objective: ${researchObjective || 'General research documentation sync'}`

      const message = `Publish the following research findings to documentation tools.\n\n${researchContent}${notionPage ? `\n\nNotion Workspace/Page: ${notionPage}` : ''}${githubRepo ? `\n\nGitHub Repository: ${githubRepo}` : ''}${customLabels ? `\n\nCustom Labels for Issues: ${customLabels}` : ''}\n\nPlease create a Notion page with the full research report and create GitHub issues for each prioritized recommendation with appropriate labels and priority levels.`

      const result = await callAIAgent(message, DOC_SYNC_AGENT_ID)
      if (result.success && result.response?.status === 'success') {
        setData(result.response.result as DocSyncResponse)
      } else {
        setError(result.response?.message || result.error || 'Failed to publish documentation')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {hasResearch && (
        <Card className="backdrop-blur-md bg-white/75 border border-white/[0.18] shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold tracking-tight flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary/70" />
              Research Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="p-4 bg-muted/30 rounded-xl">
              <p className="text-sm leading-relaxed text-muted-foreground">
                {sampleMode
                  ? 'Research package generated with 7 sections: Executive Summary, Survey Questions (9), Feedback Analysis, Transcript Insights (3 interviews), Prioritized Recommendations (P0-P3), Impact Scores, and Next Steps.'
                  : researchData?.executive_summary
                    ? (researchData.executive_summary.length > 300
                        ? researchData.executive_summary.slice(0, 300) + '...'
                        : researchData.executive_summary)
                    : 'Research data available for publishing.'}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="backdrop-blur-md bg-white/75 border border-white/[0.18] shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold tracking-tight flex items-center gap-2">
            <Database className="h-5 w-5 text-primary/70" />
            Publishing Configuration
          </CardTitle>
          <p className="text-sm text-muted-foreground leading-relaxed">Configure where to publish your research findings. Connected to Notion and GitHub.</p>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="notion" className="font-medium text-sm flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5" />
                Notion Workspace / Page
              </Label>
              <Input
                id="notion"
                placeholder="e.g., Product Research Hub"
                value={sampleMode ? 'Product Research Hub' : notionPage}
                onChange={(e) => setNotionPage(e.target.value)}
                className="rounded-xl"
                disabled={sampleMode}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="github" className="font-medium text-sm flex items-center gap-1.5">
                <GitBranch className="h-3.5 w-3.5" />
                GitHub Repository (owner/repo)
              </Label>
              <Input
                id="github"
                placeholder="e.g., acme/product-app"
                value={sampleMode ? 'acme/product-app' : githubRepo}
                onChange={(e) => setGithubRepo(e.target.value)}
                className="rounded-xl"
                disabled={sampleMode}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="labels" className="font-medium text-sm flex items-center gap-1.5">
              <Tag className="h-3.5 w-3.5" />
              Custom Labels for GitHub Issues
            </Label>
            <Input
              id="labels"
              placeholder="e.g., user-research, q2-priority, feedback-driven"
              value={sampleMode ? 'user-research, q2-priority, feedback-driven' : customLabels}
              onChange={(e) => setCustomLabels(e.target.value)}
              className="rounded-xl"
              disabled={sampleMode}
            />
          </div>
          {error && (
            <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-xl text-sm">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}
          <Button
            onClick={handlePublish}
            disabled={loading || sampleMode}
            className="w-full rounded-xl h-11 font-medium"
          >
            {loading ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Publishing to Tools...</>
            ) : (
              <><ExternalLink className="mr-2 h-4 w-4" />Publish to Tools</>
            )}
          </Button>
        </CardContent>
      </Card>

      {displayData && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="default" className="rounded-lg bg-green-600">
              <CheckCircle className="h-3 w-3 mr-1" />
              Synced
            </Badge>
            <span className="text-sm text-muted-foreground">{displayData?.sync_status ?? 'Sync complete'}</span>
          </div>

          <Card className="backdrop-blur-md bg-white/75 border border-white/[0.18] shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold tracking-tight flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary/70" />
                Notion Page Summary
              </CardTitle>
            </CardHeader>
            <CardContent>{renderMarkdown(displayData?.notion_page_summary ?? '')}</CardContent>
          </Card>

          <Card className="backdrop-blur-md bg-white/75 border border-white/[0.18] shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold tracking-tight flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-primary/70" />
                GitHub Issues Created
              </CardTitle>
            </CardHeader>
            <CardContent>{renderMarkdown(displayData?.github_issues_created ?? '')}</CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="backdrop-blur-md bg-white/75 border border-white/[0.18] shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold tracking-tight flex items-center gap-2">
                  <Link2 className="h-4 w-4 text-primary/70" />
                  Tracking Links
                </CardTitle>
              </CardHeader>
              <CardContent>{renderMarkdown(displayData?.tracking_links ?? '')}</CardContent>
            </Card>
            <Card className="backdrop-blur-md bg-white/75 border border-white/[0.18] shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold tracking-tight flex items-center gap-2">
                  <Database className="h-4 w-4 text-primary/70" />
                  Research Metadata
                </CardTitle>
              </CardHeader>
              <CardContent>{renderMarkdown(displayData?.metadata ?? '')}</CardContent>
            </Card>
          </div>
        </div>
      )}

      {!displayData && !loading && (
        <div className="text-center py-16">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-muted/50 mb-4">
            <Database className="h-7 w-7 text-muted-foreground/50" />
          </div>
          <h3 className="text-lg font-semibold tracking-tight mb-2">Publish Research Insights</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
            {hasResearch
              ? 'Configure your Notion and GitHub settings above, then publish your research findings to keep your team aligned.'
              : 'Generate a research package in the Research Workspace tab first, then publish findings to Notion and GitHub.'}
          </p>
        </div>
      )}
    </div>
  )
}