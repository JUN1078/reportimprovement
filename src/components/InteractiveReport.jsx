import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactEChartsCore from 'echarts-for-react/lib/core';
import * as echarts from 'echarts/core';
import { RadarChart, BarChart, GaugeChart, PieChart } from 'echarts/charts';
import {
  TitleComponent, TooltipComponent, LegendComponent, GridComponent,
  RadarComponent, PolarComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';

import { COGNITIVE_DOMAINS, NEURO_DOMAINS, DEFAULT_BAND_CFG } from '@/data/game-config';
import { getClassification } from '@/lib/data-processor';
import { evaluateParticipant } from '@/lib/cutoff-evaluator';

import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import ScoreGauge from '@/components/interactive/ScoreGauge';
import DomainCard from '@/components/interactive/DomainCard';
import AnimatedCounter from '@/components/interactive/AnimatedCounter';

// Register ECharts modules
echarts.use([
  RadarChart, BarChart, GaugeChart, PieChart,
  TitleComponent, TooltipComponent, LegendComponent, GridComponent,
  RadarComponent, PolarComponent, CanvasRenderer,
]);

const sectionVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, staggerChildren: 0.1 } },
};

export default function InteractiveReport({
  data, personalityData, selectedParticipant, bandCfg = DEFAULT_BAND_CFG, cutoff
}) {
  const [activeTab, setActiveTab] = useState('overview');

  const participant = useMemo(() => {
    return data?.participants?.[selectedParticipant] || null;
  }, [data, selectedParticipant]);

  const persParticipant = useMemo(() => {
    return personalityData?.participants?.[selectedParticipant] || null;
  }, [personalityData, selectedParticipant]);

  const evaluation = useMemo(() => {
    if (!participant || !cutoff?.applied) return null;
    return evaluateParticipant(participant, cutoff);
  }, [participant, cutoff]);

  const allParticipants = useMemo(() => {
    return data?.participants ? Object.values(data.participants) : [];
  }, [data]);

  if (!participant) {
    return (
      <div className="flex items-center justify-center h-64 text-[var(--muted)]">
        <p>Select a participant to view interactive report</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl p-8"
        style={{
          background: 'linear-gradient(135deg, #27385c 0%, #435f9c 50%, #6f98b2 100%)',
        }}
      >
        {/* Decorative elements */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-white/20 -translate-y-1/2 translate-x-1/3" />
          <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-white/10 translate-y-1/3 -translate-x-1/4" />
          <svg className="absolute right-8 bottom-8 opacity-20" width="120" height="120" viewBox="0 0 120 120">
            <polygon points="60,10 110,90 10,90" fill="none" stroke="white" strokeWidth="2" />
            <circle cx="60" cy="60" r="40" fill="none" stroke="white" strokeWidth="1.5" />
            <circle cx="60" cy="60" r="20" fill="none" stroke="white" strokeWidth="1" />
          </svg>
        </div>

        <div className="relative z-10 flex items-center gap-8">
          {/* Avatar */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
            className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-3xl font-extrabold text-white border border-white/20 shadow-lg"
          >
            {participant.name?.charAt(0)?.toUpperCase() || '?'}
          </motion.div>

          <div className="flex-1">
            <motion.h2
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="text-2xl font-extrabold text-white"
            >
              {participant.name}
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-white/60 text-sm mt-1"
            >
              ID: {participant.id}
            </motion.p>
            {evaluation && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-2"
              >
                <Badge variant={evaluation.qualified ? 'success' : 'destructive'} className="text-sm px-3 py-1">
                  {evaluation.qualified ? 'Qualified' : 'Not Qualified'}
                </Badge>
              </motion.div>
            )}
          </div>

          {/* Score summary */}
          <div className="flex gap-6">
            <ScoreGauge
              value={participant.overallCognitive}
              label="Cognitive"
              sublabel="percentile"
              color="#ed9e72"
              size={120}
              delay={300}
            />
            <ScoreGauge
              value={participant.overallNeuro}
              label="Neuro"
              sublabel="percentile"
              color="#acc673"
              size={120}
              delay={500}
            />
          </div>
        </div>
      </motion.div>

      {/* Tab Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full justify-start gap-1 bg-[var(--surface-2)] p-1 rounded-xl">
          <TabsTrigger value="overview" className="rounded-lg">Overview</TabsTrigger>
          <TabsTrigger value="cognitive" className="rounded-lg">Cognitive</TabsTrigger>
          <TabsTrigger value="neuro" className="rounded-lg">Neuro</TabsTrigger>
          {persParticipant && <TabsTrigger value="personality" className="rounded-lg">Personality</TabsTrigger>}
          <TabsTrigger value="comparison" className="rounded-lg">Comparison</TabsTrigger>
          <TabsTrigger value="recommendations" className="rounded-lg">Recommendations</TabsTrigger>
          <TabsTrigger value="gamification" className="rounded-lg">Game Profile</TabsTrigger>
        </TabsList>

        <AnimatePresence mode="wait">
          <TabsContent value="overview" key="overview">
            <OverviewTab participant={participant} persParticipant={persParticipant} allParticipants={allParticipants} bandCfg={bandCfg} />
          </TabsContent>
          <TabsContent value="cognitive" key="cognitive">
            <CognitiveTab participant={participant} bandCfg={bandCfg} />
          </TabsContent>
          <TabsContent value="neuro" key="neuro">
            <NeuroTab participant={participant} bandCfg={bandCfg} />
          </TabsContent>
          {persParticipant && (
            <TabsContent value="personality" key="personality">
              <PersonalityTab participant={persParticipant} />
            </TabsContent>
          )}
          <TabsContent value="comparison" key="comparison">
            <ComparisonTab participant={participant} allParticipants={allParticipants} bandCfg={bandCfg} />
          </TabsContent>
          <TabsContent value="recommendations" key="recommendations">
            <RecommendationsTab participant={participant} persParticipant={persParticipant} bandCfg={bandCfg} />
          </TabsContent>
          <TabsContent value="gamification" key="gamification">
            <GamificationTab participant={participant} persParticipant={persParticipant} allParticipants={allParticipants} bandCfg={bandCfg} />
          </TabsContent>
        </AnimatePresence>
      </Tabs>
    </div>
  );
}

// ── Overview Tab ──
function OverviewTab({ participant, persParticipant, allParticipants, bandCfg }) {
  const radarOption = useMemo(() => {
    const cogKeys = Object.keys(COGNITIVE_DOMAINS);
    const neuroKeys = Object.keys(NEURO_DOMAINS);
    const allKeys = [...cogKeys, ...neuroKeys];
    const labels = allKeys.map(k => (COGNITIVE_DOMAINS[k] || NEURO_DOMAINS[k])?.label || k);

    const pData = allKeys.map(k =>
      participant.cognitiveScores?.[k] ?? participant.neuroScores?.[k] ?? 0
    );

    const avgData = allKeys.map(k => {
      const vals = allParticipants
        .map(p => p.cognitiveScores?.[k] ?? p.neuroScores?.[k])
        .filter(v => v != null);
      return vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
    });

    return {
      tooltip: { trigger: 'item' },
      legend: { bottom: 0, textStyle: { fontSize: 11 } },
      radar: {
        indicator: labels.map(l => ({ name: l, max: 100 })),
        shape: 'polygon',
        splitArea: { areaStyle: { color: ['rgba(67,95,156,0.02)', 'rgba(67,95,156,0.06)'] } },
        axisLine: { lineStyle: { color: 'rgba(67,95,156,0.15)' } },
        splitLine: { lineStyle: { color: 'rgba(67,95,156,0.1)' } },
        axisName: { fontSize: 10, color: '#5769aa' },
      },
      series: [{
        type: 'radar',
        data: [
          {
            value: pData,
            name: participant.name,
            lineStyle: { color: '#435f9c', width: 2 },
            areaStyle: { color: 'rgba(67,95,156,0.15)' },
            itemStyle: { color: '#435f9c' },
          },
          {
            value: avgData,
            name: 'Batch Average',
            lineStyle: { color: '#acc673', width: 1.5, type: 'dashed' },
            areaStyle: { color: 'rgba(172,198,115,0.08)' },
            itemStyle: { color: '#acc673' },
          },
        ],
      }],
    };
  }, [participant, allParticipants]);

  const bandDistribution = useMemo(() => {
    const bands = { Superior: 0, 'High Average': 0, Average: 0, 'Low Average': 0, 'Below Average': 0 };
    const allScores = { ...participant.cognitiveScores, ...participant.neuroScores };
    for (const pct of Object.values(allScores)) {
      if (pct == null) continue;
      const cls = getClassification(pct, bandCfg);
      if (bands[cls.label] !== undefined) bands[cls.label]++;
    }
    return bands;
  }, [participant, bandCfg]);

  const pieOption = {
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    series: [{
      type: 'pie',
      radius: ['45%', '70%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
      label: { show: true, fontSize: 11 },
      data: [
        { value: bandDistribution['Superior'], name: 'Superior', itemStyle: { color: '#435f9c' } },
        { value: bandDistribution['High Average'], name: 'High Avg', itemStyle: { color: '#acc673' } },
        { value: bandDistribution['Average'], name: 'Average', itemStyle: { color: '#ed9e72' } },
        { value: bandDistribution['Low Average'], name: 'Low Avg', itemStyle: { color: '#e28383' } },
        { value: bandDistribution['Below Average'], name: 'Below Avg', itemStyle: { color: '#e55e5e' } },
      ].filter(d => d.value > 0),
    }],
  };

  return (
    <motion.div variants={sectionVariants} initial="hidden" animate="visible" className="space-y-6 mt-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Radar */}
        <Card>
          <CardHeader>
            <CardTitle>Performance Profile</CardTitle>
            <CardDescription>Multi-domain radar comparison vs batch average</CardDescription>
          </CardHeader>
          <CardContent>
            <ReactEChartsCore echarts={echarts} option={radarOption} style={{ height: 380 }} />
          </CardContent>
        </Card>

        {/* Band distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Band Distribution</CardTitle>
            <CardDescription>Score classification across all domains</CardDescription>
          </CardHeader>
          <CardContent>
            <ReactEChartsCore echarts={echarts} option={pieOption} style={{ height: 280 }} />
            <div className="grid grid-cols-5 gap-2 mt-4">
              {Object.entries(bandDistribution).map(([label, count]) => (
                <div key={label} className="text-center">
                  <div className="text-xl font-extrabold text-[var(--text-primary)]">{count}</div>
                  <div className="text-[10px] text-[var(--muted)] font-medium">{label}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Cognitive Rank', value: getRank(participant, allParticipants, 'overallCognitive'), suffix: ` / ${allParticipants.length}`, color: '#ed9e72' },
          { label: 'Neuro Rank', value: getRank(participant, allParticipants, 'overallNeuro'), suffix: ` / ${allParticipants.length}`, color: '#acc673' },
          { label: 'Strongest Domain', value: getStrongest(participant), isText: true, color: '#435f9c' },
          { label: 'Weakest Domain', value: getWeakest(participant), isText: true, color: '#e55e5e' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.1 }}
          >
            <Card className="p-4">
              <div className="text-xs text-[var(--muted)] font-semibold mb-1">{stat.label}</div>
              {stat.isText ? (
                <div className="text-sm font-bold text-[var(--text-primary)] truncate">{stat.value}</div>
              ) : (
                <div className="text-2xl font-extrabold" style={{ color: stat.color }}>
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} delay={300 + i * 100} />
                </div>
              )}
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Personality summary */}
      {persParticipant?.bigFive && (
        <Card>
          <CardHeader>
            <CardTitle>Personality Snapshot</CardTitle>
            <CardDescription>Big Five traits overview</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {['openness', 'conscientiousness', 'extraversion', 'agreeableness', 'emotionalStability'].map((trait, i) => {
                const score = persParticipant.bigFive[trait];
                if (score == null) return null;
                const colors = {
                  openness: '#9b59b6', conscientiousness: '#4169e1', extraversion: '#ff4757',
                  agreeableness: '#2ecc71', emotionalStability: '#f39c12',
                };
                return (
                  <motion.div
                    key={trait}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * i }}
                    className="flex items-center gap-3"
                  >
                    <span className="w-36 text-xs font-semibold capitalize text-[var(--text-primary)]">
                      {trait === 'emotionalStability' ? 'Emotional Stability' : trait}
                    </span>
                    <div className="flex-1">
                      <Progress value={score} indicatorColor={colors[trait]} className="h-3" />
                    </div>
                    <span className="w-10 text-right text-sm font-bold" style={{ color: colors[trait] }}>
                      {Math.round(score)}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}

// ── Cognitive Tab ──
function CognitiveTab({ participant, bandCfg }) {
  const cogKeys = Object.keys(COGNITIVE_DOMAINS);

  const barOption = useMemo(() => {
    const labels = cogKeys.map(k => COGNITIVE_DOMAINS[k].label);
    const values = cogKeys.map(k => Math.round(participant.cognitiveScores?.[k] || 0));
    const colors = cogKeys.map(k => {
      const pct = participant.cognitiveScores?.[k];
      return pct != null ? getClassification(pct, bandCfg).color : '#94a3b8';
    });

    return {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: 150, right: 30, top: 20, bottom: 30 },
      xAxis: { type: 'value', max: 100, axisLabel: { formatter: '{value}th' } },
      yAxis: {
        type: 'category',
        data: labels.reverse(),
        axisLabel: { fontSize: 11, fontWeight: 600 },
      },
      series: [{
        type: 'bar',
        data: values.reverse().map((v, i) => ({
          value: v,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
              { offset: 0, color: colors.reverse()[i] + '80' },
              { offset: 1, color: colors[i] },
            ]),
            borderRadius: [0, 6, 6, 0],
          },
        })),
        barWidth: 20,
        label: { show: true, position: 'right', fontSize: 11, fontWeight: 700, formatter: '{c}th' },
      }],
    };
  }, [participant, bandCfg, cogKeys]);

  return (
    <motion.div variants={sectionVariants} initial="hidden" animate="visible" className="space-y-6 mt-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#ed9e72]" />
            Cognitive Performance
          </CardTitle>
          <CardDescription>Overall: <AnimatedCounter value={Math.round(participant.overallCognitive || 0)} suffix="th percentile" className="font-bold text-[var(--text-primary)]" /></CardDescription>
        </CardHeader>
        <CardContent>
          <ReactEChartsCore echarts={echarts} option={barOption} style={{ height: 300 }} />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {cogKeys.map((key, i) => (
          <DomainCard
            key={key}
            name={COGNITIVE_DOMAINS[key].label}
            percentile={participant.cognitiveScores?.[key]}
            sten={participant.cognitiveSten?.[key]}
            color={COGNITIVE_DOMAINS[key].color}
            description={COGNITIVE_DOMAINS[key].description}
            index={i}
            bandCfg={bandCfg}
          />
        ))}
      </div>
    </motion.div>
  );
}

// ── Neuro Tab ──
function NeuroTab({ participant, bandCfg }) {
  const neuroKeys = Object.keys(NEURO_DOMAINS);

  const barOption = useMemo(() => {
    const labels = neuroKeys.map(k => NEURO_DOMAINS[k].label);
    const values = neuroKeys.map(k => Math.round(participant.neuroScores?.[k] || 0));
    const colors = neuroKeys.map(k => {
      const pct = participant.neuroScores?.[k];
      return pct != null ? getClassification(pct, bandCfg).color : '#94a3b8';
    });

    return {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: 150, right: 30, top: 20, bottom: 30 },
      xAxis: { type: 'value', max: 100, axisLabel: { formatter: '{value}th' } },
      yAxis: {
        type: 'category',
        data: [...labels].reverse(),
        axisLabel: { fontSize: 11, fontWeight: 600 },
      },
      series: [{
        type: 'bar',
        data: [...values].reverse().map((v, i) => ({
          value: v,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
              { offset: 0, color: [...colors].reverse()[i] + '80' },
              { offset: 1, color: [...colors].reverse()[i] },
            ]),
            borderRadius: [0, 6, 6, 0],
          },
        })),
        barWidth: 20,
        label: { show: true, position: 'right', fontSize: 11, fontWeight: 700, formatter: '{c}th' },
      }],
    };
  }, [participant, bandCfg, neuroKeys]);

  return (
    <motion.div variants={sectionVariants} initial="hidden" animate="visible" className="space-y-6 mt-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#acc673]" />
            Neuroscience Performance
          </CardTitle>
          <CardDescription>Overall: <AnimatedCounter value={Math.round(participant.overallNeuro || 0)} suffix="th percentile" className="font-bold text-[var(--text-primary)]" /></CardDescription>
        </CardHeader>
        <CardContent>
          <ReactEChartsCore echarts={echarts} option={barOption} style={{ height: 350 }} />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {neuroKeys.map((key, i) => (
          <DomainCard
            key={key}
            name={NEURO_DOMAINS[key].label}
            percentile={participant.neuroScores?.[key]}
            sten={participant.neuroSten?.[key]}
            color={NEURO_DOMAINS[key].color}
            description={NEURO_DOMAINS[key].description}
            index={i}
            bandCfg={bandCfg}
          />
        ))}
      </div>
    </motion.div>
  );
}

// ── Personality Tab ──
function PersonalityTab({ participant }) {
  const BIG_FIVE = ['openness', 'conscientiousness', 'extraversion', 'agreeableness', 'emotionalStability'];
  const LABELS = { openness: 'Openness', conscientiousness: 'Conscientiousness', extraversion: 'Extraversion', agreeableness: 'Agreeableness', emotionalStability: 'Emotional Stability' };
  const COLORS = { openness: '#9b59b6', conscientiousness: '#4169e1', extraversion: '#ff4757', agreeableness: '#2ecc71', emotionalStability: '#f39c12' };

  const radarOption = useMemo(() => {
    if (!participant?.bigFive) return null;
    return {
      tooltip: {},
      radar: {
        indicator: BIG_FIVE.map(t => ({ name: LABELS[t], max: 100 })),
        shape: 'polygon',
        splitArea: { areaStyle: { color: ['rgba(124,58,237,0.02)', 'rgba(124,58,237,0.06)'] } },
        axisName: { fontSize: 10 },
      },
      series: [{
        type: 'radar',
        data: [{
          value: BIG_FIVE.map(t => participant.bigFive[t] || 0),
          name: participant.name,
          lineStyle: { color: '#7c3aed', width: 2 },
          areaStyle: { color: 'rgba(124,58,237,0.2)' },
          itemStyle: { color: '#7c3aed' },
        }],
      }],
    };
  }, [participant]);

  if (!participant?.bigFive) {
    return <div className="text-center text-[var(--muted)] py-12">No personality data available</div>;
  }

  return (
    <motion.div variants={sectionVariants} initial="hidden" animate="visible" className="space-y-6 mt-4">
      {/* Archetype badge */}
      {participant.archetype && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <Card className="inline-block p-6 bg-gradient-to-br from-purple-500/5 to-indigo-500/5">
            <div className="text-4xl mb-2">{participant.archetype?.emoji || '🎭'}</div>
            <div className="text-lg font-extrabold text-[var(--text-primary)]">{participant.archetype?.label}</div>
            <div className="text-xs text-[var(--muted)] mt-1">{participant.archetype?.tagline}</div>
          </Card>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Radar */}
        <Card>
          <CardHeader>
            <CardTitle>Big Five Profile</CardTitle>
          </CardHeader>
          <CardContent>
            {radarOption && <ReactEChartsCore echarts={echarts} option={radarOption} style={{ height: 320 }} />}
          </CardContent>
        </Card>

        {/* Trait bars */}
        <Card>
          <CardHeader>
            <CardTitle>Trait Scores</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {BIG_FIVE.map((trait, i) => {
              const score = participant.bigFive[trait];
              if (score == null) return null;
              const level = score >= 80 ? 'Very High' : score >= 65 ? 'High' : score >= 40 ? 'Moderate' : score >= 25 ? 'Low' : 'Very Low';
              return (
                <motion.div
                  key={trait}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-bold text-[var(--text-primary)]">{LABELS[trait]}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-[10px]">{level}</Badge>
                      <span className="text-sm font-extrabold" style={{ color: COLORS[trait] }}>{Math.round(score)}</span>
                    </div>
                  </div>
                  <Progress value={score} indicatorColor={COLORS[trait]} className="h-3" />
                </motion.div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}

// ── Comparison Tab ──
function ComparisonTab({ participant, allParticipants, bandCfg }) {
  const comparisonOption = useMemo(() => {
    if (allParticipants.length < 2) return null;

    const cogKeys = Object.keys(COGNITIVE_DOMAINS);
    const categories = cogKeys.map(k => COGNITIVE_DOMAINS[k].label);

    const pData = cogKeys.map(k => Math.round(participant.cognitiveScores?.[k] || 0));
    const avgData = cogKeys.map(k => {
      const vals = allParticipants.map(p => p.cognitiveScores?.[k]).filter(v => v != null);
      return vals.length > 0 ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
    });
    const maxData = cogKeys.map(k => {
      const vals = allParticipants.map(p => p.cognitiveScores?.[k]).filter(v => v != null);
      return vals.length > 0 ? Math.round(Math.max(...vals)) : 0;
    });

    return {
      tooltip: { trigger: 'axis' },
      legend: { bottom: 0 },
      grid: { left: 150, right: 30, top: 10, bottom: 40 },
      yAxis: { type: 'category', data: [...categories].reverse(), axisLabel: { fontSize: 10 } },
      xAxis: { type: 'value', max: 100 },
      series: [
        {
          name: participant.name,
          type: 'bar',
          data: [...pData].reverse(),
          itemStyle: { color: '#435f9c', borderRadius: [0, 4, 4, 0] },
          barWidth: 12,
        },
        {
          name: 'Batch Average',
          type: 'bar',
          data: [...avgData].reverse(),
          itemStyle: { color: '#acc673', borderRadius: [0, 4, 4, 0] },
          barWidth: 12,
        },
        {
          name: 'Batch Max',
          type: 'bar',
          data: [...maxData].reverse(),
          itemStyle: { color: '#e2e8f0', borderRadius: [0, 4, 4, 0] },
          barWidth: 12,
        },
      ],
    };
  }, [participant, allParticipants]);

  // Ranking table
  const rankings = useMemo(() => {
    const sorted = [...allParticipants].sort((a, b) => (b.overallCognitive || 0) - (a.overallCognitive || 0));
    return sorted.map((p, i) => ({ ...p, rank: i + 1 }));
  }, [allParticipants]);

  return (
    <motion.div variants={sectionVariants} initial="hidden" animate="visible" className="space-y-6 mt-4">
      {comparisonOption && (
        <Card>
          <CardHeader>
            <CardTitle>Batch Comparison</CardTitle>
            <CardDescription>Your scores vs batch average and maximum</CardDescription>
          </CardHeader>
          <CardContent>
            <ReactEChartsCore echarts={echarts} option={comparisonOption} style={{ height: 350 }} />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Participant Rankings</CardTitle>
          <CardDescription>Ranked by overall cognitive percentile</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="max-h-[400px] overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-[var(--surface)]">
                <tr className="border-b border-[var(--border)]">
                  <th className="text-left py-2 px-3 font-semibold text-[var(--muted)]">#</th>
                  <th className="text-left py-2 px-3 font-semibold text-[var(--muted)]">Name</th>
                  <th className="text-center py-2 px-3 font-semibold text-[var(--muted)]">Cognitive</th>
                  <th className="text-center py-2 px-3 font-semibold text-[var(--muted)]">Neuro</th>
                  <th className="text-center py-2 px-3 font-semibold text-[var(--muted)]">Band</th>
                </tr>
              </thead>
              <tbody>
                {rankings.map((p) => {
                  const isMe = p.id === participant.id;
                  const cls = getClassification(p.overallCognitive, bandCfg);
                  return (
                    <motion.tr
                      key={p.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className={`border-b border-[var(--border)] ${isMe ? 'bg-[var(--brand)]/5 font-bold' : ''}`}
                    >
                      <td className="py-2 px-3">{p.rank}</td>
                      <td className="py-2 px-3">
                        {p.name}
                        {isMe && <Badge variant="default" className="ml-2 text-[10px]">You</Badge>}
                      </td>
                      <td className="py-2 px-3 text-center font-semibold">{Math.round(p.overallCognitive || 0)}</td>
                      <td className="py-2 px-3 text-center font-semibold">{Math.round(p.overallNeuro || 0)}</td>
                      <td className="py-2 px-3 text-center">
                        <Badge
                          variant={cls.label === 'Superior' ? 'default' : cls.label.includes('High') ? 'success' : cls.label === 'Average' ? 'warning' : 'destructive'}
                          className="text-[10px]"
                        >
                          {cls.label}
                        </Badge>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ── Recommendations Tab ──
function RecommendationsTab({ participant, persParticipant }) {
  const b5 = persParticipant?.bigFive || {};

  // ── Work Role Recommendations ──
  const workRoles = useMemo(() => {
    const s = (key) => participant.cognitiveScores?.[key] || participant.neuroScores?.[key] || 0;
    const p = (key) => b5[key] || 50;

    const roles = [
      {
        role: 'Project Management & Leadership', icon: '🎯', color: '#1e40af',
        fit: Math.round((s('executiveFunction') * 0.35 + s('strategicPlanning') * 0.35 + p('conscientiousness') * 0.3)),
        desc: 'Strategic planning, resource allocation, team coordination, and goal-driven execution.',
        drivers: ['Executive Function', 'Strategic Planning', 'Conscientiousness'],
      },
      {
        role: 'Data Analysis & Research', icon: '📊', color: '#6366f1',
        fit: Math.round((s('workingMemory') * 0.3 + s('attention') * 0.3 + s('visualReasoning') * 0.2 + p('openness') * 0.2)),
        desc: 'Pattern recognition, systematic analysis, hypothesis testing, and evidence-based insights.',
        drivers: ['Working Memory', 'Attention', 'Visual Reasoning'],
      },
      {
        role: 'Customer Relations & HR', icon: '🤝', color: '#7c3aed',
        fit: Math.round((s('emotionRecognition') * 0.35 + p('agreeableness') * 0.3 + p('extraversion') * 0.2 + p('emotionalStability') * 0.15)),
        desc: 'Interpersonal communication, conflict resolution, empathy-driven engagement.',
        drivers: ['Emotion Recognition', 'Agreeableness', 'Extraversion'],
      },
      {
        role: 'Innovation & R&D', icon: '💡', color: '#059669',
        fit: Math.round((s('cognitiveFlexibility') * 0.3 + s('riskTaking') * 0.2 + p('openness') * 0.3 + s('visualReasoning') * 0.2)),
        desc: 'Creative problem-solving, experimentation, adaptive thinking, and novel solution design.',
        drivers: ['Cognitive Flexibility', 'Risk Taking', 'Openness'],
      },
      {
        role: 'Technical Operations', icon: '⚙️', color: '#475569',
        fit: Math.round((s('spatialProcessing') * 0.3 + s('psychomotorSpeed') * 0.25 + s('perceptualSpeed') * 0.25 + p('conscientiousness') * 0.2)),
        desc: 'Precision execution, technical troubleshooting, hands-on operational tasks.',
        drivers: ['Spatial Processing', 'Psychomotor Speed', 'Perceptual Speed'],
      },
      {
        role: 'Quality Assurance', icon: '🔍', color: '#dc2626',
        fit: Math.round((s('attention') * 0.35 + s('perceptualSpeed') * 0.25 + p('conscientiousness') * 0.25 + s('workingMemory') * 0.15)),
        desc: 'Detail-oriented inspection, systematic verification, error detection and prevention.',
        drivers: ['Attention', 'Perceptual Speed', 'Conscientiousness'],
      },
    ];
    return roles.sort((a, b) => b.fit - a.fit);
  }, [participant, b5]);

  // ── Personal Improvement ──
  const improvements = useMemo(() => {
    const allDomains = [];
    for (const [k, cfg] of Object.entries(COGNITIVE_DOMAINS)) {
      const pct = participant.cognitiveScores?.[k];
      const sten = participant.cognitiveSten?.[k];
      if (pct != null) allDomains.push({ key: k, label: cfg.label, pct, sten, color: cfg.color });
    }
    for (const [k, cfg] of Object.entries(NEURO_DOMAINS)) {
      const pct = participant.neuroScores?.[k];
      const sten = participant.neuroSten?.[k];
      if (pct != null) allDomains.push({ key: k, label: cfg.label, pct, sten, color: cfg.color });
    }
    allDomains.sort((a, b) => a.pct - b.pct);

    const devActions = {
      workingMemory: ['Dual n-back training (15 min/day)', 'Information chunking strategies', 'Spaced repetition for retention', 'Multi-task simulation exercises'],
      attention: ['Mindfulness meditation (10 min/day)', 'Pomodoro technique implementation', 'Environmental distraction audit', 'Sustained focus training games'],
      visualReasoning: ['Pattern recognition puzzles daily', 'Logic game training (Sudoku, Nonograms)', 'Data visualization practice', 'Abstract reasoning exercises'],
      spatialProcessing: ['Mental rotation exercises', '3D modeling or design tasks', 'Spatial navigation challenges', 'Map reading and orientation practice'],
      executiveFunction: ['Project management frameworks (Kanban)', 'Priority matrix practice (Eisenhower)', 'Goal decomposition exercises', 'Multi-step planning drills'],
      cognitiveFlexibility: ['Task-switching exercises', 'Cross-functional collaboration', 'New skill learning rotation', 'Perspective-taking activities'],
      riskTaking: ['Controlled risk simulation games', 'Decision-making frameworks study', 'Progressive exposure to uncertainty', 'Cost-benefit analysis practice'],
      strategicPlanning: ['Chess / strategy board games', 'Scenario planning exercises', 'Long-term project planning practice', 'Anticipation and forecasting drills'],
      effortMotivation: ['Progressive challenge setting', 'Intrinsic motivation development', 'Reward structuring techniques', 'Delayed gratification exercises'],
      decisionMaking: ['Decision journaling (daily)', 'Pros-cons analysis practice', 'Probabilistic thinking training', 'Feedback-based learning games'],
      psychomotorSpeed: ['Fine motor skill exercises', 'Reaction time training apps', 'Hand-eye coordination activities', 'Speed-accuracy tradeoff practice'],
      perceptualSpeed: ['Visual discrimination tasks', 'Speed reading exercises', 'Pattern matching drills', 'Timed comparison exercises'],
      emotionRecognition: ['Empathy training modules', 'Facial expression study resources', 'Active listening practice', 'Emotion vocabulary expansion'],
    };

    return allDomains.slice(0, 5).map(d => ({
      ...d,
      priority: d.sten <= 3 ? 'Critical' : d.sten <= 5 ? 'Important' : 'Nice to Have',
      priorityColor: d.sten <= 3 ? '#dc2626' : d.sten <= 5 ? '#d97706' : '#059669',
      timeline: d.sten <= 3 ? '1-3 months' : d.sten <= 5 ? '3-6 months' : '6-12 months',
      actions: devActions[d.key] || ['Structured skill training', 'Mentored practice sessions', 'Regular progress assessments', 'Targeted exercises'],
    }));
  }, [participant]);

  // ── Social Compatibility ──
  const socialProfile = useMemo(() => {
    const ext = b5.extraversion || 50;
    const agr = b5.agreeableness || 50;
    const con = b5.conscientiousness || 50;
    const emo = b5.emotionalStability || 50;
    const emRec = participant.neuroScores?.emotionRecognition || 50;
    const exFn = participant.cognitiveScores?.executiveFunction || 50;
    const stPl = participant.neuroScores?.strategicPlanning || 50;

    return [
      {
        icon: '💬', title: 'Communication Style',
        label: ext >= 65 ? 'Expressive Communicator' : ext >= 40 ? 'Balanced Communicator' : 'Reflective Communicator',
        desc: ext >= 65
          ? 'Naturally outgoing and articulate. Prefers verbal discussions and open dialogue. Great at rallying teams.'
          : ext >= 40
          ? 'Adapts communication style to context. Comfortable in both group and one-on-one settings.'
          : 'Prefers thoughtful, written communication. Excels in one-on-one conversations and detailed analysis.',
        score: ext,
        scoreLabel: 'Extraversion',
        color: '#ff4757',
      },
      {
        icon: '👥', title: 'Team Role',
        label: con >= 65 && exFn >= 60 ? 'Coordinator' : agr >= 65 ? 'Harmonizer' : ext >= 65 ? 'Energizer' : 'Specialist',
        desc: con >= 65 && exFn >= 60
          ? 'Natural organizer who ensures team stays on track. Sets priorities and delegates effectively.'
          : agr >= 65
          ? 'Maintains team cohesion and morale. Skilled at reading group dynamics and resolving tensions.'
          : ext >= 65
          ? 'Brings energy and enthusiasm to the team. Motivates others and drives engagement.'
          : 'Focuses on individual contributions and deep expertise. Provides reliable, high-quality work.',
        score: (con + exFn) / 2,
        scoreLabel: 'Conscientiousness + Exec Function',
        color: '#4169e1',
      },
      {
        icon: '⚖️', title: 'Conflict Resolution',
        label: agr >= 65 && emo >= 60 ? 'Collaborative' : emo >= 65 ? 'Assertive' : agr >= 50 ? 'Compromising' : 'Accommodating',
        desc: agr >= 65 && emo >= 60
          ? 'Seeks win-win solutions with empathy. Approaches conflict with understanding and patience.'
          : emo >= 65
          ? 'Addresses conflict directly and firmly. Values clarity and decisive resolution.'
          : agr >= 50
          ? 'Willing to find middle ground. Balances own needs with others\' concerns pragmatically.'
          : 'Tends to minimize conflict. May benefit from assertiveness training for difficult conversations.',
        score: (agr + emo) / 2,
        scoreLabel: 'Agreeableness + Emotional Stability',
        color: '#2ecc71',
      },
      {
        icon: '👑', title: 'Leadership Style',
        label: ext >= 65 && stPl >= 60 ? 'Visionary Leader' : con >= 65 ? 'Structured Leader' : emRec >= 65 ? 'Servant Leader' : 'Emerging Leader',
        desc: ext >= 65 && stPl >= 60
          ? 'Inspires through big-picture thinking and enthusiasm. Excels at rallying teams around shared goals.'
          : con >= 65
          ? 'Leads through organization, clear expectations, and systematic processes. Reliable and consistent.'
          : emRec >= 65
          ? 'Leads through empathy and support. Focuses on developing team members and psychological safety.'
          : 'Leadership potential developing. Benefits from mentorship and structured development opportunities.',
        score: (ext + stPl) / 2,
        scoreLabel: 'Extraversion + Strategic Planning',
        color: '#f39c12',
      },
    ];
  }, [participant, b5]);

  return (
    <motion.div variants={sectionVariants} initial="hidden" animate="visible" className="space-y-8 mt-4">
      {/* ── Work Recommendations ── */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">💼</span>
          <div>
            <h3 className="text-lg font-extrabold text-[var(--text-primary)]">Work Role Recommendations</h3>
            <p className="text-xs text-[var(--muted)]">Roles matched to your cognitive, neuro, and personality profile</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {workRoles.map((role, i) => {
            const fitLabel = role.fit >= 70 ? 'Strong Fit' : role.fit >= 50 ? 'Moderate Fit' : 'Developing';
            const fitVariant = role.fit >= 70 ? 'success' : role.fit >= 50 ? 'warning' : 'destructive';
            return (
              <motion.div
                key={role.role}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="h-full">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{role.icon}</span>
                      <Badge variant={fitVariant} className="text-xs">{fitLabel}</Badge>
                    </div>
                    <CardTitle className="text-sm">{role.role}</CardTitle>
                    <CardDescription className="text-xs">{role.desc}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-2">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-[var(--muted)]">Fit Score</span>
                        <span className="font-bold" style={{ color: role.color }}>{role.fit}%</span>
                      </div>
                      <Progress value={role.fit} indicatorColor={role.color} className="h-2" />
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {role.drivers.map(d => (
                        <span key={d} className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--surface-2)] text-[var(--muted)]">{d}</span>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* ── Personal Improvement ── */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">📈</span>
          <div>
            <h3 className="text-lg font-extrabold text-[var(--text-primary)]">Personal Improvement Plan</h3>
            <p className="text-xs text-[var(--muted)]">Targeted development areas based on your lowest-scoring domains</p>
          </div>
        </div>
        <div className="space-y-4">
          {improvements.map((item, i) => (
            <motion.div
              key={item.key}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card>
                <CardContent className="pt-4">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-white font-extrabold text-lg" style={{ background: item.color }}>
                      {item.sten}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-sm text-[var(--text-primary)]">{item.label}</span>
                        <Badge variant={item.sten <= 3 ? 'destructive' : item.sten <= 5 ? 'warning' : 'success'} className="text-[10px]">
                          {item.priority}
                        </Badge>
                        <span className="text-[10px] text-[var(--muted)] ml-auto">Timeline: {item.timeline}</span>
                      </div>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-xs text-[var(--muted)]">STEN {item.sten} — {Math.round(item.pct)}th percentile</span>
                        <Progress value={item.pct} indicatorColor={item.color} className="h-1.5 flex-1 max-w-[120px]" />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {item.actions.map((action, j) => (
                          <div key={j} className="flex items-start gap-1.5 text-xs text-[var(--text-secondary)]">
                            <span className="text-[var(--muted)] mt-0.5">•</span>
                            <span>{action}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── Social Compatibility ── */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">🤝</span>
          <div>
            <h3 className="text-lg font-extrabold text-[var(--text-primary)]">Social Compatibility Profile</h3>
            <p className="text-xs text-[var(--muted)]">Communication, team dynamics, conflict resolution, and leadership analysis</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {socialProfile.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="h-full">
                <CardContent className="pt-4">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">{item.icon}</span>
                    <div>
                      <div className="text-[10px] text-[var(--muted)] font-semibold uppercase tracking-wide">{item.title}</div>
                      <div className="text-sm font-bold text-[var(--text-primary)]">{item.label}</div>
                    </div>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mb-3 leading-relaxed">{item.desc}</p>
                  <div>
                    <div className="flex justify-between items-center text-[10px] mb-1">
                      <span className="text-[var(--muted)]">{item.scoreLabel}</span>
                      <span className="font-bold" style={{ color: item.color }}>{Math.round(item.score)}</span>
                    </div>
                    <Progress value={item.score} indicatorColor={item.color} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Team composition advice */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-4"
        >
          <Card className="bg-gradient-to-r from-[var(--brand)]/5 to-transparent">
            <CardContent className="pt-4">
              <div className="flex items-start gap-3">
                <span className="text-xl">🧩</span>
                <div>
                  <div className="text-sm font-bold text-[var(--text-primary)] mb-1">Ideal Team Composition</div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {(b5.extraversion || 50) >= 60
                      ? `${participant.name} thrives in collaborative, communicative teams. Pair with detail-oriented colleagues who complement their big-picture thinking.`
                      : `${participant.name} works best in smaller, focused teams with clear roles. Pair with outgoing colleagues who facilitate group communication.`}
                    {' '}
                    {(b5.conscientiousness || 50) >= 60
                      ? 'High conscientiousness makes them a natural anchor for team accountability.'
                      : 'Benefits from teammates who provide structure and follow-through on timelines.'}
                    {' '}
                    {(participant.neuroScores?.emotionRecognition || 50) >= 60
                      ? 'Strong emotion recognition supports team harmony and conflict prevention.'
                      : 'Benefits from explicit communication norms to prevent misunderstandings.'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}

// ── Gamification Tab ──
function GamificationTab({ participant, persParticipant, allParticipants }) {

  // ── XP & Level Engine ──
  const gameProfile = useMemo(() => {
    const cogStens = Object.keys(COGNITIVE_DOMAINS).map(k => participant.cognitiveSten?.[k] || 0);
    const neuroStens = Object.keys(NEURO_DOMAINS).map(k => participant.neuroSten?.[k] || 0);
    const allStens = [...cogStens, ...neuroStens];
    const totalXP = allStens.reduce((s, v) => s + v * 100, 0);
    const maxXP = allStens.length * 10 * 100;

    const TIERS = [
      { minXP: 0, title: 'Recruit I', tier: 'Recruit', emoji: '🪖', color: '#94a3b8', glow: '#94a3b820' },
      { minXP: 2000, title: 'Recruit II', tier: 'Recruit', emoji: '🪖', color: '#94a3b8', glow: '#94a3b820' },
      { minXP: 3500, title: 'Recruit III', tier: 'Recruit', emoji: '🪖', color: '#94a3b8', glow: '#94a3b820' },
      { minXP: 5000, title: 'Specialist I', tier: 'Specialist', emoji: '🥉', color: '#cd7f32', glow: '#cd7f3220' },
      { minXP: 6000, title: 'Specialist II', tier: 'Specialist', emoji: '🥉', color: '#cd7f32', glow: '#cd7f3220' },
      { minXP: 7000, title: 'Specialist III', tier: 'Specialist', emoji: '🥉', color: '#cd7f32', glow: '#cd7f3220' },
      { minXP: 8000, title: 'Expert I', tier: 'Expert', emoji: '🥈', color: '#9ca3af', glow: '#9ca3af20' },
      { minXP: 9000, title: 'Expert II', tier: 'Expert', emoji: '🥈', color: '#9ca3af', glow: '#9ca3af20' },
      { minXP: 9500, title: 'Expert III', tier: 'Expert', emoji: '🥈', color: '#9ca3af', glow: '#9ca3af20' },
      { minXP: 10000, title: 'Elite I', tier: 'Elite', emoji: '🥇', color: '#eab308', glow: '#eab30820' },
      { minXP: 10500, title: 'Elite II', tier: 'Elite', emoji: '🥇', color: '#eab308', glow: '#eab30820' },
      { minXP: 11000, title: 'Elite III', tier: 'Elite', emoji: '🥇', color: '#eab308', glow: '#eab30820' },
      { minXP: 11500, title: 'Champion I', tier: 'Champion', emoji: '💎', color: '#06b6d4', glow: '#06b6d420' },
      { minXP: 12500, title: 'Champion II', tier: 'Champion', emoji: '💎', color: '#06b6d4', glow: '#06b6d420' },
      { minXP: 13000, title: 'Legend', tier: 'Legend', emoji: '👑', color: '#a855f7', glow: '#a855f720' },
    ];

    let currentTier = TIERS[0];
    let nextTier = TIERS[1];
    for (let i = TIERS.length - 1; i >= 0; i--) {
      if (totalXP >= TIERS[i].minXP) {
        currentTier = TIERS[i];
        nextTier = TIERS[i + 1] || null;
        break;
      }
    }
    const xpToNext = nextTier ? nextTier.minXP - totalXP : 0;
    const xpProgress = nextTier ? ((totalXP - currentTier.minXP) / (nextTier.minXP - currentTier.minXP)) * 100 : 100;

    return { totalXP, maxXP, currentTier, nextTier, xpToNext, xpProgress, allStens, cogStens, neuroStens };
  }, [participant]);

  // ── Battle Stats (RPG style) ──
  const battleStats = useMemo(() => {
    const cs = k => participant.cognitiveScores?.[k] || 0;
    const ns = k => participant.neuroScores?.[k] || 0;
    return [
      { name: 'Brainpower', icon: '🧠', color: '#6366f1', value: Math.round((cs('workingMemory') + cs('visualReasoning')) / 2), desc: 'Working Memory + Visual Reasoning' },
      { name: 'Agility', icon: '⚡', color: '#f59e0b', value: Math.round((ns('psychomotorSpeed') + ns('perceptualSpeed')) / 2), desc: 'Psychomotor Speed + Perceptual Speed' },
      { name: 'Focus', icon: '🎯', color: '#0ea5e9', value: Math.round((cs('attention') + cs('executiveFunction')) / 2), desc: 'Attention + Executive Function' },
      { name: 'Adaptability', icon: '🔄', color: '#10b981', value: Math.round((cs('cognitiveFlexibility') + ns('riskTaking')) / 2), desc: 'Cognitive Flexibility + Risk Taking' },
      { name: 'Empathy', icon: '❤️', color: '#f43f5e', value: Math.round((ns('emotionRecognition') + (persParticipant?.bigFive?.agreeableness || 50)) / 2), desc: 'Emotion Recognition + Agreeableness' },
      { name: 'Strategy', icon: '♟️', color: '#8b5cf6', value: Math.round((ns('strategicPlanning') + ns('decisionMaking')) / 2), desc: 'Strategic Planning + Decision Making' },
    ];
  }, [participant, persParticipant]);

  // ── Achievements ──
  const achievements = useMemo(() => {
    const cogSten = k => participant.cognitiveSten?.[k] || 0;
    const neuroSten = k => participant.neuroSten?.[k] || 0;
    const allStens = gameProfile.allStens;
    const n = allParticipants.length;
    const cogRank = getRank(participant, allParticipants, 'overallCognitive');
    const neuroRank = getRank(participant, allParticipants, 'overallNeuro');
    const minSten = Math.min(...allStens.filter(v => v > 0));
    const maxSten = Math.max(...allStens);

    return [
      { id: 'cognitive_elite', icon: '🧠', title: 'Cognitive Elite', desc: 'Overall Cognitive STEN ≥ 8', unlocked: (participant.overallCognitiveSten || 0) >= 8, rarity: 'legendary', color: '#6366f1' },
      { id: 'neuro_master', icon: '⚡', title: 'Neuro Master', desc: 'Overall Neuro STEN ≥ 8', unlocked: (participant.overallNeuroSten || 0) >= 8, rarity: 'legendary', color: '#059669' },
      { id: 'balanced_mind', icon: '⚖️', title: 'Balanced Mind', desc: 'All domains STEN ≥ 4', unlocked: minSten >= 4, rarity: 'epic', color: '#0ea5e9' },
      { id: 'peak_performer', icon: '🏔️', title: 'Peak Performer', desc: 'Any domain reaches STEN 10', unlocked: maxSten >= 10, rarity: 'legendary', color: '#a855f7' },
      { id: 'top_10', icon: '🏆', title: 'Top 10%', desc: 'Cognitive rank in top 10% of batch', unlocked: n >= 5 && cogRank <= Math.ceil(n * 0.1), rarity: 'epic', color: '#eab308' },
      { id: 'top_quartile', icon: '🥇', title: 'Top Quartile', desc: 'Cognitive rank in top 25% of batch', unlocked: n >= 4 && cogRank <= Math.ceil(n * 0.25), rarity: 'rare', color: '#f59e0b' },
      { id: 'memory_champ', icon: '💾', title: 'Memory Champion', desc: 'Working Memory STEN ≥ 8', unlocked: cogSten('workingMemory') >= 8, rarity: 'rare', color: '#3b82f6' },
      { id: 'speed_demon', icon: '🏎️', title: 'Speed Demon', desc: 'Psychomotor Speed STEN ≥ 8', unlocked: neuroSten('psychomotorSpeed') >= 8, rarity: 'rare', color: '#ef4444' },
      { id: 'empath', icon: '🫀', title: 'Empath', desc: 'Emotion Recognition STEN ≥ 7', unlocked: neuroSten('emotionRecognition') >= 7, rarity: 'uncommon', color: '#f43f5e' },
      { id: 'risk_taker', icon: '🎲', title: 'Calculated Risk', desc: 'Risk Taking STEN ≥ 7', unlocked: neuroSten('riskTaking') >= 7, rarity: 'uncommon', color: '#f97316' },
      { id: 'strategist', icon: '♟️', title: 'Grand Strategist', desc: 'Strategic Planning STEN ≥ 7', unlocked: neuroSten('strategicPlanning') >= 7, rarity: 'uncommon', color: '#8b5cf6' },
      { id: 'polymath', icon: '🌟', title: 'Polymath', desc: 'Top 25% in both Cognitive and Neuro', unlocked: n >= 4 && cogRank <= Math.ceil(n * 0.25) && neuroRank <= Math.ceil(n * 0.25), rarity: 'legendary', color: '#06b6d4' },
      { id: 'resilient', icon: '🛡️', title: 'Resilient', desc: 'No domain STEN ≤ 2', unlocked: minSten > 2, rarity: 'uncommon', color: '#10b981' },
      { id: 'spatial_ace', icon: '🗺️', title: 'Spatial Ace', desc: 'Spatial Processing STEN ≥ 7', unlocked: cogSten('spatialProcessing') >= 7, rarity: 'uncommon', color: '#0891b2' },
      { id: 'attentive', icon: '🔍', title: 'Eagle Eye', desc: 'Attention STEN ≥ 8', unlocked: cogSten('attention') >= 8, rarity: 'rare', color: '#0ea5e9' },
      { id: 'exec_func', icon: '🎖️', title: 'Commander', desc: 'Executive Function STEN ≥ 8', unlocked: cogSten('executiveFunction') >= 8, rarity: 'rare', color: '#1e40af' },
    ];
  }, [participant, allParticipants, gameProfile]);

  const unlockedCount = achievements.filter(a => a.unlocked).length;
  const rarityOrder = { legendary: 0, epic: 1, rare: 2, uncommon: 3 };
  const sortedAchievements = [...achievements].sort((a, b) => {
    if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
    return (rarityOrder[a.rarity] || 3) - (rarityOrder[b.rarity] || 3);
  });

  const rarityColors = { legendary: '#a855f7', epic: '#f59e0b', rare: '#0ea5e9', uncommon: '#10b981' };
  const rarityBg = { legendary: 'from-purple-500/10 to-indigo-500/5', epic: 'from-amber-500/10 to-yellow-500/5', rare: 'from-sky-500/10 to-blue-500/5', uncommon: 'from-emerald-500/10 to-green-500/5' };

  return (
    <motion.div variants={sectionVariants} initial="hidden" animate="visible" className="space-y-6 mt-4">

      {/* ── Player Card ── */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative overflow-hidden rounded-2xl p-6"
        style={{ background: `linear-gradient(135deg, ${gameProfile.currentTier.glow || '#43436020'}, var(--surface-2))`, border: `2px solid ${gameProfile.currentTier.color}30` }}
      >
        <div className="absolute right-6 top-6 text-6xl opacity-10 select-none">{gameProfile.currentTier.emoji}</div>
        <div className="flex items-start gap-6">
          {/* Avatar + level */}
          <div className="flex flex-col items-center gap-2">
            <motion.div
              animate={{ boxShadow: [`0 0 0 0 ${gameProfile.currentTier.color}50`, `0 0 20px 6px ${gameProfile.currentTier.color}30`, `0 0 0 0 ${gameProfile.currentTier.color}50`] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-extrabold text-white"
              style={{ background: `linear-gradient(135deg, ${gameProfile.currentTier.color}, ${gameProfile.currentTier.color}99)` }}
            >
              {participant.name?.charAt(0)?.toUpperCase() || '?'}
            </motion.div>
            <div className="text-xs font-bold px-2 py-0.5 rounded-full text-white" style={{ background: gameProfile.currentTier.color }}>
              {gameProfile.currentTier.emoji} {gameProfile.currentTier.title}
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="text-xl font-extrabold text-[var(--text-primary)] mb-0.5">{participant.name}</h3>
            <p className="text-xs text-[var(--muted)] mb-4">
              {achievements.filter(a => a.unlocked).length} / {achievements.length} achievements unlocked
            </p>

            {/* XP Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-[var(--text-primary)]">Total XP</span>
                <span className="font-extrabold" style={{ color: gameProfile.currentTier.color }}>
                  {gameProfile.totalXP.toLocaleString()} XP
                  {gameProfile.nextTier && <span className="text-[var(--muted)] font-normal"> / {gameProfile.nextTier.minXP.toLocaleString()}</span>}
                </span>
              </div>
              <div className="h-3 rounded-full bg-[var(--surface-2)] overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(gameProfile.xpProgress, 100)}%` }}
                  transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
                  className="h-full rounded-full"
                  style={{ background: `linear-gradient(90deg, ${gameProfile.currentTier.color}80, ${gameProfile.currentTier.color})` }}
                />
              </div>
              {gameProfile.nextTier && (
                <p className="text-[10px] text-[var(--muted)]">
                  {gameProfile.xpToNext.toLocaleString()} XP to <strong style={{ color: gameProfile.nextTier.color }}>{gameProfile.nextTier.title}</strong>
                </p>
              )}
            </div>
          </div>

          {/* XP Stats */}
          <div className="flex flex-col items-end gap-2 text-right">
            <div>
              <div className="text-2xl font-extrabold text-[var(--text-primary)]">{unlockedCount}</div>
              <div className="text-[10px] text-[var(--muted)]">Badges</div>
            </div>
            <div>
              <div className="text-2xl font-extrabold text-[var(--text-primary)]">#{getRank(participant, allParticipants, 'overallCognitive')}</div>
              <div className="text-[10px] text-[var(--muted)]">Rank</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Battle Stats ── */}
      <div>
        <h3 className="text-base font-extrabold text-[var(--text-primary)] mb-3">⚔️ Battle Stats</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {battleStats.map((stat, i) => (
            <motion.div
              key={stat.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <Card className="text-center p-4 relative overflow-hidden">
                <div className="absolute inset-0 opacity-5" style={{ background: stat.color }} />
                <div className="text-2xl mb-2">{stat.icon}</div>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', delay: 0.3 + i * 0.08 }}
                  className="text-2xl font-extrabold mb-0.5"
                  style={{ color: stat.color }}
                >
                  {stat.value}
                </motion.div>
                <div className="text-[10px] font-bold text-[var(--text-primary)]">{stat.name}</div>
                <div className="mt-2 h-1.5 rounded-full bg-[var(--surface-2)] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${stat.value}%` }}
                    transition={{ duration: 1, delay: 0.5 + i * 0.08 }}
                    className="h-full rounded-full"
                    style={{ background: stat.color }}
                  />
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── Radar Battle Chart ── */}
      <Card>
        <CardHeader>
          <CardTitle>🕸️ Battle Stats Radar</CardTitle>
          <CardDescription>Your 6 core abilities visualized</CardDescription>
        </CardHeader>
        <CardContent>
          <ReactEChartsCore echarts={echarts} option={{
            radar: {
              indicator: battleStats.map(s => ({ name: `${s.icon} ${s.name}`, max: 100 })),
              shape: 'polygon',
              splitArea: { areaStyle: { color: ['rgba(99,102,241,0.02)', 'rgba(99,102,241,0.06)'] } },
              axisName: { fontSize: 11, fontWeight: 'bold', color: '#5769aa' },
              splitLine: { lineStyle: { color: 'rgba(99,102,241,0.12)' } },
            },
            series: [{
              type: 'radar',
              data: [{
                value: battleStats.map(s => s.value),
                name: participant.name,
                lineStyle: { color: gameProfile.currentTier.color, width: 2.5 },
                areaStyle: { color: `${gameProfile.currentTier.color}25` },
                itemStyle: { color: gameProfile.currentTier.color },
              }],
            }],
          }} style={{ height: 360 }} />
        </CardContent>
      </Card>

      {/* ── Skill Tree ── */}
      <div>
        <h3 className="text-base font-extrabold text-[var(--text-primary)] mb-3">🌲 Skill Tree</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Cognitive Skills */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ed9e72]" />Cognitive Skills
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {Object.entries(COGNITIVE_DOMAINS).map(([key, cfg], i) => {
                const sten = participant.cognitiveSten?.[key] || 0;
                const mastery = sten >= 9 ? 'Master' : sten >= 7 ? 'Advanced' : sten >= 5 ? 'Proficient' : sten >= 3 ? 'Developing' : 'Novice';
                const masteryColor = sten >= 9 ? '#a855f7' : sten >= 7 ? '#eab308' : sten >= 5 ? '#10b981' : sten >= 3 ? '#0ea5e9' : '#94a3b8';
                return (
                  <motion.div
                    key={key}
                    initial={{ opacity: 0, x: -15 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-3"
                  >
                    <div className="flex gap-0.5">
                      {[1,2,3,4,5,6,7,8,9,10].map(n => (
                        <motion.div
                          key={n}
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 0.3 + i * 0.05 + n * 0.03 }}
                          className="w-2 h-4 rounded-sm"
                          style={{ background: n <= sten ? cfg.color : 'var(--surface-2)' }}
                        />
                      ))}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-semibold text-[var(--text-primary)] truncate block">{cfg.label}</span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ color: masteryColor, background: `${masteryColor}15` }}>{mastery}</span>
                    <span className="text-xs font-extrabold w-5 text-right" style={{ color: cfg.color }}>{sten}</span>
                  </motion.div>
                );
              })}
            </CardContent>
          </Card>

          {/* Neuro Skills */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#acc673]" />Neuro Skills
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {Object.entries(NEURO_DOMAINS).map(([key, cfg], i) => {
                const sten = participant.neuroSten?.[key] || 0;
                const mastery = sten >= 9 ? 'Master' : sten >= 7 ? 'Advanced' : sten >= 5 ? 'Proficient' : sten >= 3 ? 'Developing' : 'Novice';
                const masteryColor = sten >= 9 ? '#a855f7' : sten >= 7 ? '#eab308' : sten >= 5 ? '#10b981' : sten >= 3 ? '#0ea5e9' : '#94a3b8';
                return (
                  <motion.div
                    key={key}
                    initial={{ opacity: 0, x: -15 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-3"
                  >
                    <div className="flex gap-0.5">
                      {[1,2,3,4,5,6,7,8,9,10].map(n => (
                        <motion.div
                          key={n}
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 0.3 + i * 0.05 + n * 0.03 }}
                          className="w-2 h-4 rounded-sm"
                          style={{ background: n <= sten ? cfg.color : 'var(--surface-2)' }}
                        />
                      ))}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-semibold text-[var(--text-primary)] truncate block">{cfg.label}</span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ color: masteryColor, background: `${masteryColor}15` }}>{mastery}</span>
                    <span className="text-xs font-extrabold w-5 text-right" style={{ color: cfg.color }}>{sten}</span>
                  </motion.div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ── Achievements ── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-extrabold text-[var(--text-primary)]">🏅 Achievements</h3>
          <span className="text-sm font-bold text-[var(--muted)]">{unlockedCount} / {achievements.length} unlocked</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {sortedAchievements.map((ach, i) => (
            <motion.div
              key={ach.id}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05, type: 'spring' }}
              whileHover={{ scale: 1.03 }}
            >
              <Card className={`relative overflow-hidden transition-all ${ach.unlocked ? '' : 'opacity-40 grayscale'}`}>
                {ach.unlocked && (
                  <div className={`absolute inset-0 bg-gradient-to-br ${rarityBg[ach.rarity]}`} />
                )}
                <CardContent className="pt-4 pb-3 text-center relative">
                  <motion.div
                    animate={ach.unlocked ? {
                      y: [0, -3, 0],
                    } : {}}
                    transition={{ repeat: Infinity, duration: 2.5, delay: i * 0.1 }}
                    className="text-3xl mb-2"
                  >
                    {ach.unlocked ? ach.icon : '🔒'}
                  </motion.div>
                  <div className="text-xs font-extrabold text-[var(--text-primary)] mb-0.5">{ach.title}</div>
                  <div className="text-[10px] text-[var(--muted)] mb-2 leading-tight">{ach.desc}</div>
                  <span
                    className="text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide"
                    style={{ background: `${rarityColors[ach.rarity]}20`, color: rarityColors[ach.rarity] }}
                  >
                    {ach.rarity}
                  </span>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── Improvement Ideation ── */}
      <ImprovementIdeation participant={participant} gameProfile={gameProfile} />

      {/* ── Mini Leaderboard ── */}
      <Card>
        <CardHeader>
          <CardTitle>🏆 XP Leaderboard</CardTitle>
          <CardDescription>Ranked by total XP (sum of all STEN × 100)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[...allParticipants]
              .map(p => {
                const stens = [
                  ...Object.keys(COGNITIVE_DOMAINS).map(k => p.cognitiveSten?.[k] || 0),
                  ...Object.keys(NEURO_DOMAINS).map(k => p.neuroSten?.[k] || 0),
                ];
                return { ...p, totalXP: stens.reduce((s, v) => s + v * 100, 0) };
              })
              .sort((a, b) => b.totalXP - a.totalXP)
              .slice(0, 8)
              .map((p, i) => {
                const isMe = p.id === participant.id;
                const medals = ['🥇', '🥈', '🥉'];
                const maxXP = Math.max(...allParticipants.map(x => {
                  const st = [
                    ...Object.keys(COGNITIVE_DOMAINS).map(k => x.cognitiveSten?.[k] || 0),
                    ...Object.keys(NEURO_DOMAINS).map(k => x.neuroSten?.[k] || 0),
                  ];
                  return st.reduce((s, v) => s + v * 100, 0);
                }), 1);
                const barW = Math.round((p.totalXP / maxXP) * 100);
                return (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.07 }}
                    className={`flex items-center gap-3 p-2.5 rounded-xl transition-all ${isMe ? 'ring-2 ring-[var(--brand)] bg-[var(--brand)]/5' : 'bg-[var(--surface-2)]'}`}
                  >
                    <div className="w-7 text-center font-extrabold text-sm">
                      {i < 3 ? medals[i] : <span className="text-[var(--muted)]">{i + 1}</span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold text-[var(--text-primary)] truncate">
                        {p.name}
                        {isMe && <Badge variant="default" className="ml-2 text-[9px]">You</Badge>}
                      </div>
                      <div className="h-1.5 mt-1 rounded-full bg-[var(--surface)] overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${barW}%` }}
                          transition={{ duration: 0.8, delay: 0.3 + i * 0.07 }}
                          className="h-full rounded-full"
                          style={{ background: isMe ? 'var(--brand)' : i === 0 ? '#eab308' : '#94a3b8' }}
                        />
                      </div>
                    </div>
                    <div className="text-sm font-extrabold text-right" style={{ color: isMe ? 'var(--brand)' : i === 0 ? '#eab308' : 'var(--muted)' }}>
                      {p.totalXP.toLocaleString()}
                      <div className="text-[9px] font-normal text-[var(--muted)]">XP</div>
                    </div>
                  </motion.div>
                );
              })}
          </div>
        </CardContent>
      </Card>

    </motion.div>
  );
}

// ── Improvement Ideation Component ──
function ImprovementIdeation({ participant, gameProfile }) {
  const [expanded, setExpanded] = useState(null);

  const ideations = useMemo(() => {
    const allDomains = [];
    for (const [k, cfg] of Object.entries(COGNITIVE_DOMAINS)) {
      const sten = participant.cognitiveSten?.[k];
      if (sten != null) allDomains.push({ key: k, label: cfg.label, color: cfg.color, sten, type: 'cognitive' });
    }
    for (const [k, cfg] of Object.entries(NEURO_DOMAINS)) {
      const sten = participant.neuroSten?.[k];
      if (sten != null) allDomains.push({ key: k, label: cfg.label, color: cfg.color, sten, type: 'neuro' });
    }
    allDomains.sort((a, b) => a.sten - b.sten);
    const weakest3 = allDomains.slice(0, 3);

    const IDEAS = {
      workingMemory: {
        quick: ['Try the dual n-back app (15 min/day)', 'Memorize 10 new words daily', 'Chunk phone numbers before dialing'],
        mid: ['Join a memory sports club', 'Complete the Memory League 30-day challenge', 'Practice the Method of Loci technique'],
        long: ['Build a second-brain system (Obsidian / Roam)', 'Take a cognitive training certification', 'Coach others in memory techniques'],
        tools: ['Dual N-Back (app)', 'Anki (spaced repetition)', 'Lumosity Memory Trail'],
        career: ['Data Analyst', 'Software Architect', 'Academic Researcher'],
      },
      attention: {
        quick: ['Set a 25-min Pomodoro timer right now', 'Remove phone from your workspace', 'Try 5-min mindfulness before a task'],
        mid: ['Complete a 21-day deep work challenge', 'Audit your digital notifications weekly', 'Practice single-tasking for one week'],
        long: ['Build a distraction-free workspace system', 'Develop a personal flow-state protocol', 'Pursue mindfulness-based cognitive therapy'],
        tools: ['Forest app', 'Freedom.to', 'Headspace Focus'],
        career: ['Quality Assurance', 'Surgical Tech', 'Air Traffic Controller'],
      },
      visualReasoning: {
        quick: ['Solve one logic puzzle today (Nonogram)', 'Sketch a visual map of your current project', 'Study one infographic in depth'],
        mid: ['Complete a 30-day visual thinking journal', 'Learn Miro / FigJam for visual thinking', 'Take a data visualization short course'],
        long: ['Build a portfolio of visual frameworks', 'Master UX design thinking process', 'Publish a visual explainer article'],
        tools: ['Brilliant.org', 'Miro', 'Khan Academy Logic'],
        career: ['UX Designer', 'Data Scientist', 'Systems Architect'],
      },
      spatialProcessing: {
        quick: ['Assemble a 3D puzzle today', 'Mentally rotate 5 objects before sleep', 'Navigate somewhere new without GPS'],
        mid: ['Learn 3D modelling basics (Blender)', 'Complete a robotics kit project', 'Take an engineering drawing short course'],
        long: ['Master CAD software (AutoCAD / SolidWorks)', 'Build a physical prototype of an idea', 'Pursue engineering or architecture study'],
        tools: ['Blender (free 3D)', 'GeoGebra 3D', 'Tinkercad'],
        career: ['Civil Engineer', 'Game Designer', 'Surgeon'],
      },
      executiveFunction: {
        quick: ['Make a prioritized task list right now', 'Use the Eisenhower matrix for today', 'Break one stuck project into micro-steps'],
        mid: ['Implement a weekly planning ritual', 'Complete a project management short course', 'Use OKR framework for a personal goal'],
        long: ['Lead a cross-functional project end-to-end', 'Mentor others in project planning', 'Get PMP or PRINCE2 certified'],
        tools: ['Notion', 'Linear', 'ClickUp'],
        career: ['Product Manager', 'Operations Director', 'Entrepreneur'],
      },
      cognitiveFlexibility: {
        quick: ['Try a different route to work today', 'Argue the opposite of your opinion on one topic', 'Read an article from a field you know nothing about'],
        mid: ['Learn a new language for 30 days', 'Job-shadow someone in a different department', 'Complete an improv comedy workshop'],
        long: ['Work on an international or cross-cultural project', 'Build a second skill in a completely different domain', 'Practice deliberate perspective-shifting journaling'],
        tools: ['Duolingo', 'MasterClass', 'Coursera cross-domain courses'],
        career: ['Consultant', 'Innovation Lead', 'Cross-functional Team Lead'],
      },
      riskTaking: {
        quick: ['Make one small decision you\'ve been avoiding', 'Pitch one bold idea in your next meeting', 'Sign up for something uncertain this week'],
        mid: ['Start a side project with real stakes', 'Pitch an initiative to senior leadership', 'Participate in a startup competition'],
        long: ['Launch your own product or service', 'Build a risk tolerance training regimen', 'Study behavioral economics and decision science'],
        tools: ['Startup school (Y Combinator)', 'Decision journal template', 'Risk simulation board games'],
        career: ['Entrepreneur', 'Venture Analyst', 'Strategy Consultant'],
      },
      strategicPlanning: {
        quick: ['Play one game of chess today', 'Map out a 3-step plan for a current problem', 'Read one case study from HBR'],
        mid: ['Complete a scenario planning exercise', 'Lead a strategic review of your team\'s goals', 'Finish a business strategy course (Coursera)'],
        long: ['Build a 5-year personal strategic plan', 'Pursue an MBA or executive education program', 'Become a strategy advisor or mentor'],
        tools: ['Miro Strategy templates', 'Harvard Business Review', 'Good Strategy Bad Strategy (book)'],
        career: ['Business Strategist', 'C-Suite Executive', 'Policy Advisor'],
      },
      effortMotivation: {
        quick: ['Set a 10-minute challenge for a task you\'ve avoided', 'Write down 3 reasons you care about your current goal', 'Celebrate one small win today'],
        mid: ['Build a habit streak system (21-day minimum)', 'Design a personal reward architecture', 'Find an accountability partner'],
        long: ['Study self-determination theory', 'Develop a personal motivation framework', 'Build a growth mindset coaching practice'],
        tools: ['Streaks app', 'Habitica (gamified habits)', 'Drive (book by Daniel Pink)'],
        career: ['Coach', 'Motivational Trainer', 'High-Performance Athlete'],
      },
      decisionMaking: {
        quick: ['Journal one recent decision and its reasoning', 'List pros/cons for a pending choice right now', 'Use a coin flip to reveal your true preference'],
        mid: ['Practice pre-mortem analysis on 5 decisions', 'Study cognitive biases and track yours', 'Join a deliberate practice decision group'],
        long: ['Build a personal decision-making system', 'Study advanced probability and Bayesian thinking', 'Publish a decision frameworks guide'],
        tools: ['Decided (app)', 'Farnam Street Mental Models', 'Thinking in Bets (book)'],
        career: ['Risk Manager', 'Judge / Arbitrator', 'Executive Leader'],
      },
      psychomotorSpeed: {
        quick: ['Try a 5-minute typing speed test', 'Do a 10-minute hand-eye coordination game', 'Practice a musical instrument for 10 min'],
        mid: ['Complete a keyboard shortcut mastery course', 'Join a racket sport club for 30 days', 'Take touch-typing to 80+ WPM'],
        long: ['Master a precision-demanding craft (calligraphy, surgery sim)', 'Train for a fast-reaction sport competition', 'Build a reaction training protocol'],
        tools: ['Keybr.com', 'Aim Lab (reaction training)', 'osu! rhythm game'],
        career: ['Surgeon', 'Esports Player', 'Pilot'],
      },
      perceptualSpeed: {
        quick: ['Do one speed-reading exercise right now', 'Compare two similar images and spot differences', 'Solve a visual search puzzle'],
        mid: ['Complete a speed reading course (Spreeder)', 'Practice timed code review sessions', 'Train with pattern recognition software'],
        long: ['Develop a systematic visual inspection skill', 'Build expertise in rapid visual triage (radiology, UX)', 'Compete in a pattern recognition challenge'],
        tools: ['Spreeder', 'Lumosity Speed Match', 'Vision Tap'],
        career: ['Radiologist', 'UX Researcher', 'Security Analyst'],
      },
      emotionRecognition: {
        quick: ['Watch a silent film and track every emotion', 'Ask someone today how they\'re really feeling', 'Mirror a colleague\'s body language consciously'],
        mid: ['Take a Paul Ekman microexpression course', 'Journal your emotional reads after meetings', 'Practice active listening for 30 days'],
        long: ['Get trained in Emotional Intelligence (EQ-i)', 'Build a therapeutic communication skill set', 'Become a mediator or coach'],
        tools: ['Paul Ekman Atlas of Emotions', 'Empathy toy deck', 'Headspace'],
        career: ['HR Director', 'Therapist', 'Customer Success Lead'],
      },
    };

    return weakest3.map(d => {
      const idea = IDEAS[d.key] || {
        quick: ['Identify a specific exercise for this skill', 'Schedule 15 min of focused practice', 'Find a mentor in this area'],
        mid: ['Join a community of practitioners', 'Complete an online course', 'Set a 30-day skill challenge'],
        long: ['Build mastery through consistent practice', 'Teach others what you learn', 'Pursue a certification'],
        tools: ['Online learning platforms', 'Practice apps', 'Expert mentorship'],
        career: ['Various roles depending on specialization'],
      };
      const xpGain = (7 - d.sten) * 100;
      return { ...d, ...idea, xpGain: Math.max(xpGain, 100), priority: d.sten <= 3 ? 'critical' : d.sten <= 5 ? 'high' : 'medium' };
    });
  }, [participant]);

  const priorityColors = { critical: '#ef4444', high: '#f59e0b', medium: '#10b981' };
  const priorityLabels = { critical: '🔴 Critical', high: '🟡 High', medium: '🟢 Medium' };

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <span className="text-2xl">💡</span>
        <div>
          <h3 className="text-base font-extrabold text-[var(--text-primary)]">Level-Up Ideation</h3>
          <p className="text-xs text-[var(--muted)]">Targeted improvement ideas for your 3 lowest-scoring skills</p>
        </div>
        <div className="ml-auto text-xs text-[var(--muted)] bg-[var(--surface-2)] px-3 py-1 rounded-full font-semibold">
          Potential +{ideations.reduce((s, d) => s + d.xpGain, 0).toLocaleString()} XP
        </div>
      </div>

      <div className="space-y-3">
        {ideations.map((idea, i) => (
          <motion.div
            key={idea.key}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="overflow-hidden cursor-pointer" onClick={() => setExpanded(expanded === idea.key ? null : idea.key)}>
              {/* Header row */}
              <div className="flex items-center gap-4 p-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-extrabold text-sm flex-shrink-0"
                  style={{ background: idea.color }}
                >
                  {idea.sten}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm font-extrabold text-[var(--text-primary)]">{idea.label}</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ color: priorityColors[idea.priority], background: `${priorityColors[idea.priority]}15` }}>
                      {priorityLabels[idea.priority]}
                    </span>
                  </div>
                  <div className="flex gap-3 text-[10px] text-[var(--muted)]">
                    <span>STEN {idea.sten}</span>
                    <span>·</span>
                    <span style={{ color: gameProfile.currentTier.color }}>+{idea.xpGain.toLocaleString()} XP if improved to STEN 7</span>
                  </div>
                </div>
                <motion.span
                  animate={{ rotate: expanded === idea.key ? 180 : 0 }}
                  className="text-[var(--muted)] text-sm"
                >▼</motion.span>
              </div>

              {/* Expanded content */}
              <AnimatePresence>
                {expanded === idea.key && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden border-t border-[var(--border)]"
                  >
                    <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {/* Quick wins */}
                      <div className="bg-[var(--surface-2)] rounded-xl p-3">
                        <div className="text-xs font-extrabold text-[var(--text-primary)] mb-2">⚡ Quick Wins (Week 1)</div>
                        <ul className="space-y-1.5">
                          {idea.quick.map((q, j) => (
                            <li key={j} className="flex items-start gap-1.5 text-[11px] text-[var(--text-secondary)]">
                              <span className="text-[var(--muted)] mt-0.5 flex-shrink-0">→</span>{q}
                            </li>
                          ))}
                        </ul>
                      </div>
                      {/* Mid term */}
                      <div className="bg-[var(--surface-2)] rounded-xl p-3">
                        <div className="text-xs font-extrabold text-[var(--text-primary)] mb-2">📅 1-3 Months</div>
                        <ul className="space-y-1.5">
                          {idea.mid.map((q, j) => (
                            <li key={j} className="flex items-start gap-1.5 text-[11px] text-[var(--text-secondary)]">
                              <span className="text-[var(--muted)] mt-0.5 flex-shrink-0">→</span>{q}
                            </li>
                          ))}
                        </ul>
                      </div>
                      {/* Long term */}
                      <div className="bg-[var(--surface-2)] rounded-xl p-3">
                        <div className="text-xs font-extrabold text-[var(--text-primary)] mb-2">🎯 Long-Term (6-12 months)</div>
                        <ul className="space-y-1.5">
                          {idea.long.map((q, j) => (
                            <li key={j} className="flex items-start gap-1.5 text-[11px] text-[var(--text-secondary)]">
                              <span className="text-[var(--muted)] mt-0.5 flex-shrink-0">→</span>{q}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    {/* Tools + Career */}
                    <div className="px-4 pb-4 flex flex-wrap gap-4">
                      <div>
                        <div className="text-[10px] font-bold text-[var(--muted)] mb-1.5 uppercase tracking-wide">🛠️ Recommended Tools</div>
                        <div className="flex flex-wrap gap-1.5">
                          {idea.tools.map((t, j) => (
                            <span key={j} className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--text-secondary)] font-medium">{t}</span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] font-bold text-[var(--muted)] mb-1.5 uppercase tracking-wide">💼 Career Paths</div>
                        <div className="flex flex-wrap gap-1.5">
                          {idea.career.map((c, j) => (
                            <span key={j} className="text-[10px] px-2 py-0.5 rounded-full font-medium" style={{ background: `${idea.color}15`, color: idea.color }}>{c}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ── Helpers ──
function getRank(p, all, key) {
  const sorted = [...all].sort((a, b) => (b[key] || 0) - (a[key] || 0));
  return sorted.findIndex(x => x.id === p.id) + 1;
}

function getStrongest(p) {
  const all = { ...COGNITIVE_DOMAINS, ...NEURO_DOMAINS };
  let best = null, bestVal = -1;
  for (const [k, cfg] of Object.entries(all)) {
    const val = p.cognitiveScores?.[k] ?? p.neuroScores?.[k] ?? 0;
    if (val > bestVal) { bestVal = val; best = cfg.label; }
  }
  return best || 'N/A';
}

function getWeakest(p) {
  const all = { ...COGNITIVE_DOMAINS, ...NEURO_DOMAINS };
  let worst = null, worstVal = 101;
  for (const [k, cfg] of Object.entries(all)) {
    const val = p.cognitiveScores?.[k] ?? p.neuroScores?.[k];
    if (val != null && val < worstVal) { worstVal = val; worst = cfg.label; }
  }
  return worst || 'N/A';
}
