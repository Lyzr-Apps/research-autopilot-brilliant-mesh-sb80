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
import { Loader2, Mail, Clock, HelpCircle, Users, Send, CheckCircle, AlertCircle, Calendar } from 'lucide-react'

const OUTREACH_AGENT_ID = '69a2dc837dae55a11f83a16f'

interface OutreachResponse {
  draft_emails: string
  suggested_time_slots: string
  screener_questions: string
  participant_notes: string
  action_status: string
}

interface OutreachSchedulingProps {
  researchObjective: string
  sampleMode: boolean
}

const SAMPLE_DATA: OutreachResponse = {
  draft_emails: '## Draft Interview Invitations\n\n**Email 1 - Sarah Chen (Enterprise PM at Acme Corp)**\n\nSubject: Quick Chat About Your Product Management Workflow?\n\nHi Sarah,\n\nI hope this finds you well! I\'m reaching out because we\'re conducting research on how product managers handle user feedback and feature prioritization.\n\nGiven your experience managing enterprise products at Acme, your perspective would be incredibly valuable. We\'d love to schedule a 30-minute interview at your convenience.\n\nAs a thank you, we\'ll share the full research report with actionable insights for PM workflows.\n\nBest regards\n\n---\n\n**Email 2 - Marcus Rivera (Startup Founder)**\n\nSubject: Your Input on PM Tools - 30 Min Interview\n\nHi Marcus,\n\nI noticed your recent post about scaling product processes at early-stage startups. We\'re researching exactly this topic and would love to hear your firsthand experience.\n\nWould you be open to a 30-minute video call? We\'re flexible on timing and happy to work around your schedule.\n\nLooking forward to connecting!',
  suggested_time_slots: '## Suggested Time Slots\n\n**Week of March 3-7:**\n1. Tuesday, March 4 - 10:00 AM PST / 1:00 PM EST\n2. Wednesday, March 5 - 2:00 PM PST / 5:00 PM EST\n3. Thursday, March 6 - 11:00 AM PST / 2:00 PM EST\n\n**Week of March 10-14:**\n4. Monday, March 10 - 9:00 AM PST / 12:00 PM EST\n5. Friday, March 14 - 3:00 PM PST / 6:00 PM EST\n\n*All slots are 30 minutes. Calendar invites will include video call links.*',
  screener_questions: '## Screener Questions\n\n1. **Role & Experience:** What is your current role, and how long have you been in product management?\n2. **Tool Usage:** Which PM tools do you currently use for user research and feedback management?\n3. **Pain Points:** What is the biggest challenge you face when synthesizing user feedback into actionable insights?',
  participant_notes: '## Participant Notes\n\n**Sarah Chen** - Enterprise PM, 6+ years experience. Focus on B2B SaaS. Likely to provide insights on scalability and enterprise workflows. Personalization: Reference her team\'s recent product launch.\n\n**Marcus Rivera** - Startup founder, 3 years PM experience. Solo PM handling everything. Personalization: Reference his LinkedIn post about scrappy research methods.\n\n**Priya Patel** - Mid-market PM, 4 years experience. Strong in data-driven decisions. Personalization: Mention her conference talk on feedback loops.',
  action_status: 'Drafts generated successfully. Emails are ready for review and approval before sending via Gmail. Calendar events will be created upon approval with the selected time slots.'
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
        if (line === '---') return <Separator key={i} className="my-3" />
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

export default function OutreachScheduling({ researchObjective, sampleMode }: OutreachSchedulingProps) {
  const [context, setContext] = useState('')
  const [participants, setParticipants] = useState('')
  const [preferredTimes, setPreferredTimes] = useState('')
  const [recipientEmail, setRecipientEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const [data, setData] = useState<OutreachResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [sendStatus, setSendStatus] = useState<string | null>(null)

  const displayData = sampleMode ? SAMPLE_DATA : data
  const effectiveContext = context || researchObjective

  const handleDraftOutreach = async () => {
    if (!effectiveContext.trim() && !sampleMode) return
    setLoading(true)
    setError(null)
    setSendStatus(null)
    try {
      const message = `Draft outreach emails for user research interviews.\n\nResearch Context: ${effectiveContext}${participants ? `\n\nParticipant Profiles:\n${participants}` : ''}${preferredTimes ? `\n\nPreferred Times: ${preferredTimes}` : ''}${recipientEmail ? `\n\nSend emails to: ${recipientEmail}` : ''}`
      const result = await callAIAgent(message, OUTREACH_AGENT_ID)
      if (result.success && result.response?.status === 'success') {
        setData(result.response.result as OutreachResponse)
      } else {
        setError(result.response?.message || result.error || 'Failed to draft outreach')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleApproveAndSend = async () => {
    if (!data || !recipientEmail.trim()) return
    setSending(true)
    setError(null)
    setSendStatus(null)
    try {
      const message = `Please approve and send the following emails via Gmail.\n\nDraft Emails:\n${data.draft_emails ?? ''}\n\nRecipient email: ${recipientEmail}\n\nSuggested Time Slots:\n${data.suggested_time_slots ?? ''}\n\nPlease send the emails and create calendar events for the suggested time slots.`
      const result = await callAIAgent(message, OUTREACH_AGENT_ID)
      if (result.success && result.response?.status === 'success') {
        const responseData = result.response.result as OutreachResponse
        setSendStatus(responseData?.action_status ?? 'Emails sent successfully')
      } else {
        setError(result.response?.message || result.error || 'Failed to send emails')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card className="backdrop-blur-md bg-white/75 border border-white/[0.18] shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold tracking-tight flex items-center gap-2">
            <Mail className="h-5 w-5 text-primary/70" />
            Outreach Configuration
          </CardTitle>
          <p className="text-sm text-muted-foreground leading-relaxed">Draft personalized interview invitations and schedule sessions with participants.</p>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="context" className="font-medium text-sm">Research Context</Label>
            <Textarea
              id="context"
              placeholder="Research objective will auto-fill from Tab 1, or enter manually..."
              value={sampleMode ? 'Understand onboarding friction and feature gaps for mid-market SaaS PMs' : (context || researchObjective)}
              onChange={(e) => setContext(e.target.value)}
              rows={2}
              className="resize-none rounded-xl"
              disabled={sampleMode}
            />
            {researchObjective && !context && !sampleMode && (
              <p className="text-xs text-muted-foreground">Auto-filled from Research Workspace</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="participants" className="font-medium text-sm">Participant Profiles</Label>
            <Textarea
              id="participants"
              placeholder="Name, email, role - one per line&#10;e.g., Sarah Chen, sarah@acme.com, Enterprise PM"
              value={sampleMode ? 'Sarah Chen, sarah@acme.com, Enterprise PM at Acme Corp\nMarcus Rivera, marcus@startup.io, Startup Founder\nPriya Patel, priya@midco.com, Mid-market PM' : participants}
              onChange={(e) => setParticipants(e.target.value)}
              rows={4}
              className="resize-none rounded-xl"
              disabled={sampleMode}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="times" className="font-medium text-sm">Preferred Dates/Times</Label>
              <Input
                id="times"
                placeholder="e.g., Next week, mornings PST"
                value={sampleMode ? 'Next two weeks, mornings PST preferred' : preferredTimes}
                onChange={(e) => setPreferredTimes(e.target.value)}
                className="rounded-xl"
                disabled={sampleMode}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="font-medium text-sm">Your Email (for sending) *</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@company.com"
                value={sampleMode ? 'pm@company.com' : recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                className="rounded-xl"
                disabled={sampleMode}
              />
            </div>
          </div>
          {error && (
            <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-xl text-sm">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}
          {sendStatus && (
            <div className="flex items-center gap-2 p-3 bg-green-50 text-green-700 rounded-xl text-sm">
              <CheckCircle className="h-4 w-4 shrink-0" />
              {sendStatus}
            </div>
          )}
          <Button
            onClick={handleDraftOutreach}
            disabled={loading || (!effectiveContext.trim() && !sampleMode)}
            className="w-full rounded-xl h-11 font-medium"
          >
            {loading ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Drafting Outreach...</>
            ) : (
              <><Mail className="mr-2 h-4 w-4" />Draft Outreach</>
            )}
          </Button>
        </CardContent>
      </Card>

      {displayData && (
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Badge variant="default" className="rounded-lg">Drafts Ready</Badge>
              <span className="text-sm text-muted-foreground">Review before sending</span>
            </div>
            <Button
              onClick={handleApproveAndSend}
              disabled={sending || sampleMode || !recipientEmail.trim()}
              variant="default"
              className="rounded-xl font-medium"
              size="sm"
            >
              {sending ? (
                <><Loader2 className="mr-2 h-3 w-3 animate-spin" />Sending...</>
              ) : (
                <><Send className="mr-2 h-3 w-3" />Approve & Send</>
              )}
            </Button>
          </div>

          <Card className="backdrop-blur-md bg-white/75 border border-white/[0.18] shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold tracking-tight flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary/70" />
                Draft Emails
              </CardTitle>
            </CardHeader>
            <CardContent>{renderMarkdown(displayData?.draft_emails ?? '')}</CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="backdrop-blur-md bg-white/75 border border-white/[0.18] shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold tracking-tight flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary/70" />
                  Suggested Time Slots
                </CardTitle>
              </CardHeader>
              <CardContent>{renderMarkdown(displayData?.suggested_time_slots ?? '')}</CardContent>
            </Card>
            <Card className="backdrop-blur-md bg-white/75 border border-white/[0.18] shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold tracking-tight flex items-center gap-2">
                  <HelpCircle className="h-4 w-4 text-primary/70" />
                  Screener Questions
                </CardTitle>
              </CardHeader>
              <CardContent>{renderMarkdown(displayData?.screener_questions ?? '')}</CardContent>
            </Card>
          </div>

          <Card className="backdrop-blur-md bg-white/75 border border-white/[0.18] shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold tracking-tight flex items-center gap-2">
                <Users className="h-4 w-4 text-primary/70" />
                Participant Notes
              </CardTitle>
            </CardHeader>
            <CardContent>{renderMarkdown(displayData?.participant_notes ?? '')}</CardContent>
          </Card>

          {(displayData?.action_status) && (
            <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-xl text-sm text-muted-foreground">
              <Calendar className="h-4 w-4 shrink-0" />
              {displayData.action_status}
            </div>
          )}
        </div>
      )}

      {!displayData && !loading && (
        <div className="text-center py-16">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-muted/50 mb-4">
            <Mail className="h-7 w-7 text-muted-foreground/50" />
          </div>
          <h3 className="text-lg font-semibold tracking-tight mb-2">Draft Participant Outreach</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
            Add participant profiles and preferences above. The AI will draft personalized interview invitations and suggest optimal time slots.
          </p>
        </div>
      )}
    </div>
  )
}