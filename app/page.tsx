'use client'

import React, { useState } from 'react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { FlaskConical, Mail, BookOpen, Bot } from 'lucide-react'

import ResearchWorkspace from './sections/ResearchWorkspace'
import OutreachScheduling from './sections/OutreachScheduling'
import InsightsDocumentation from './sections/InsightsDocumentation'

const THEME_VARS = {
  '--background': '0 0% 100%',
  '--foreground': '222 47% 11%',
  '--card': '0 0% 98%',
  '--card-foreground': '222 47% 11%',
  '--primary': '222 47% 11%',
  '--primary-foreground': '210 40% 98%',
  '--secondary': '210 40% 96%',
  '--secondary-foreground': '222 47% 11%',
  '--accent': '210 40% 92%',
  '--accent-foreground': '222 47% 11%',
  '--muted': '210 40% 94%',
  '--muted-foreground': '215 16% 47%',
  '--border': '214 32% 91%',
  '--destructive': '0 84% 60%',
  '--destructive-foreground': '210 40% 98%',
  '--ring': '222 47% 11%',
  '--radius': '0.875rem',
} as React.CSSProperties

interface ResearchData {
  executive_summary: string
  survey_questions: string
  feedback_analysis: string
  transcript_insights: string
  prioritized_recommendations: string
  impact_scores: string
  next_steps: string
}

const AGENTS = [
  {
    id: '69a2dc647d10af8965e14aa0',
    name: 'Research Orchestrator',
    type: 'Manager',
    purpose: 'Coordinates survey creation, feedback analysis, and transcript summarization',
  },
  {
    id: '69a2dc837dae55a11f83a16f',
    name: 'Outreach Agent',
    type: 'Independent',
    purpose: 'Drafts interview invitations, suggests time slots, sends via Gmail',
  },
  {
    id: '69a2dc84d6637621a35735e9',
    name: 'Documentation Sync',
    type: 'Independent',
    purpose: 'Publishes findings to Notion pages and creates GitHub issues',
  },
]

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function Page() {
  const [sampleMode, setSampleMode] = useState(false)
  const [researchObjective, setResearchObjective] = useState('')
  const [researchData, setResearchData] = useState<ResearchData | null>(null)
  const [activeTab, setActiveTab] = useState('research')
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const handleResearchComplete = (objective: string, data: ResearchData) => {
    setResearchObjective(objective)
    setResearchData(data)
    setActiveAgentId(null)
  }

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-background text-foreground">
        <div
          className="min-h-screen"
          style={{
            background: 'linear-gradient(135deg, hsl(210 20% 97%) 0%, hsl(220 25% 95%) 35%, hsl(200 20% 96%) 70%, hsl(230 15% 97%) 100%)',
          }}
        >
          <header className="border-b border-border/40 backdrop-blur-md bg-white/60 sticky top-0 z-30">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between h-16">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-primary text-primary-foreground">
                    <FlaskConical className="h-5 w-5" />
                  </div>
                  <div>
                    <h1 className="text-lg font-semibold tracking-tight leading-none">ResearchPilot</h1>
                    <p className="text-xs text-muted-foreground mt-0.5">AI-Powered User Research Hub</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Label htmlFor="sample-toggle" className="text-sm text-muted-foreground font-normal cursor-pointer">
                    Sample Data
                  </Label>
                  <Switch
                    id="sample-toggle"
                    checked={sampleMode}
                    onCheckedChange={setSampleMode}
                  />
                </div>
              </div>
            </div>
          </header>

          <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-3 h-12 rounded-xl bg-white/60 backdrop-blur-sm border border-border/40 p-1">
                <TabsTrigger value="research" className="rounded-lg text-sm font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm gap-2">
                  <FlaskConical className="h-4 w-4" />
                  <span className="hidden sm:inline">Research Workspace</span>
                  <span className="sm:hidden">Research</span>
                </TabsTrigger>
                <TabsTrigger value="outreach" className="rounded-lg text-sm font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm gap-2">
                  <Mail className="h-4 w-4" />
                  <span className="hidden sm:inline">Outreach & Scheduling</span>
                  <span className="sm:hidden">Outreach</span>
                </TabsTrigger>
                <TabsTrigger value="insights" className="rounded-lg text-sm font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm gap-2">
                  <BookOpen className="h-4 w-4" />
                  <span className="hidden sm:inline">Insights & Documentation</span>
                  <span className="sm:hidden">Insights</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="research">
                <ResearchWorkspace
                  onResearchComplete={handleResearchComplete}
                  sampleMode={sampleMode}
                />
              </TabsContent>

              <TabsContent value="outreach">
                <OutreachScheduling
                  researchObjective={researchObjective}
                  sampleMode={sampleMode}
                />
              </TabsContent>

              <TabsContent value="insights">
                <InsightsDocumentation
                  researchData={researchData}
                  researchObjective={researchObjective}
                  sampleMode={sampleMode}
                />
              </TabsContent>
            </Tabs>

            <Card className="mt-8 backdrop-blur-md bg-white/60 border border-border/40 shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Bot className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-muted-foreground">AI Agents</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {AGENTS.map((agent) => (
                    <div
                      key={agent.id}
                      className="flex items-start gap-3 p-3 rounded-xl bg-white/50 border border-border/30"
                    >
                      <div className="mt-0.5">
                        <div className={`w-2 h-2 rounded-full ${activeAgentId === agent.id ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium truncate">{agent.name}</span>
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0 rounded-md shrink-0">
                            {agent.type}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed line-clamp-2">
                          {agent.purpose}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}