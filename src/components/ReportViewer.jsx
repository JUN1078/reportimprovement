import { useRef, useEffect, useMemo, useState } from 'react';
import { generateCognitiveReport } from '@/lib/cognitive-report';
import { generateNeuroReport } from '@/lib/neuro-report';
import { generatePersonalityReport } from '@/lib/personality-report';
import { generateCombinedReport } from '@/lib/combined-report';
import { generateUserCard } from '@/lib/usercard-report';

export default function ReportViewer({
  data, reportType, reportMode, selectedParticipant,
  reportLang, manifestThreshold, bandCfg, personalityData, cutoff
}) {
  const containerRef = useRef();

  const reportHtml = useMemo(() => {
    try {
      const isIndividual = reportMode === 'individual';

      if (reportType === 'cognitive' && data) {
        const participant = isIndividual ? data.participants[selectedParticipant] : null;
        return generateCognitiveReport(
          participant, data.participants, isIndividual, cutoff,
          bandCfg, manifestThreshold, data.batchNorms
        );
      }

      if (reportType === 'neuro' && data) {
        const participant = isIndividual ? data.participants[selectedParticipant] : null;
        return generateNeuroReport(
          participant, data.participants, isIndividual, cutoff,
          bandCfg, manifestThreshold, data.batchNorms
        );
      }

      if (reportType === 'personality' && personalityData) {
        const participant = isIndividual ? personalityData.participants[selectedParticipant] : null;
        return generatePersonalityReport(
          participant, personalityData.participants, isIndividual, cutoff
        );
      }

      if (reportType === 'combined') {
        const cogParticipant = isIndividual && data ? data.participants[selectedParticipant] : null;
        const persParticipant = isIndividual && personalityData ? personalityData.participants[selectedParticipant] : null;
        return generateCombinedReport({
          cognitiveParticipant: cogParticipant,
          neuroParticipant: cogParticipant,
          personalityParticipant: persParticipant,
          allCogNeuroParticipants: data?.participants || {},
          allPersonalityParticipants: personalityData?.participants || {},
          isIndividual,
          cutoff,
          bandCfg,
          batchNorms: data?.batchNorms,
        });
      }

      if (reportType === 'usercard' && personalityData) {
        const participant = isIndividual ? personalityData.participants[selectedParticipant] : null;
        return generateUserCard(participant, personalityData.participants);
      }

      return `<div class="page" style="display:flex; align-items:center; justify-content:center;">
        <p style="color:#94a3b8;">No data available for this report type.</p>
      </div>`;
    } catch (err) {
      console.error('Report generation error:', err);
      return `<div class="page" style="padding:40px;">
        <h2 style="color:#da1e28;">Report Generation Error</h2>
        <pre style="font-size:12px; color:#64748b; white-space:pre-wrap;">${err.message}\n${err.stack}</pre>
      </div>`;
    }
  }, [data, personalityData, reportType, reportMode, selectedParticipant, bandCfg, manifestThreshold, cutoff, reportLang]);

  // Initialize Chart.js canvases after render
  useEffect(() => {
    if (!containerRef.current) return;
    const initCharts = async () => {
      const { Chart, registerables } = await import('chart.js');
      Chart.register(...registerables);

      const canvases = containerRef.current.querySelectorAll('canvas[data-chart]');
      canvases.forEach(c => {
        try {
          // Destroy existing chart if any
          const existingChart = Chart.getChart(c);
          if (existingChart) existingChart.destroy();

          const cfg = JSON.parse(c.dataset.chart);
          if (cfg) new Chart(c, cfg);
        } catch (e) {
          console.warn('Chart init error:', e);
        }
      });
    };
    // Small delay to ensure DOM is painted
    const timer = setTimeout(initCharts, 100);
    return () => clearTimeout(timer);
  }, [reportHtml]);

  const handleExportPDF = () => {
    window.print();
  };

  const handleExportHTML = () => {
    const fullHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>GBA Report - ${reportType} - ${reportMode}</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; background: #f1f5f9; }
    .page { width: 794px; min-height: 1123px; padding: 40px 48px; background: white; margin: 0 auto 20px; box-shadow: 0 1px 12px rgba(0,0,0,0.08); position: relative; overflow: hidden; font-size: 13px; line-height: 1.5; color: #1e293b; }
    .page.cover-page { padding: 0; display: flex; flex-direction: column; justify-content: center; align-items: center; }
    .hdr { padding: 12px 20px; border-radius: 8px; color: white; font-weight: 700; font-size: 16px; margin-bottom: 16px; }
    .cd { background: white; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; margin-bottom: 12px; }
    .g2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .g3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; }
    .bd { display: inline-block; padding: 2px 10px; border-radius: 12px; font-size: 11px; font-weight: 600; color: white; }
    .mr { display: flex; gap: 12px; margin-bottom: 12px; }
    .sten { display: flex; gap: 2px; height: 28px; }
    .sten-seg { flex: 1; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 700; color: white; opacity: 0.3; }
    .sten-seg.active { opacity: 1; }
    .sum-box { border-radius: 10px; padding: 16px; margin-bottom: 12px; }
    .sum-box.green { background: #f0fdf4; border: 1px solid #bbf7d0; }
    .sum-box.orange { background: #fffbeb; border: 1px solid #fde68a; }
    .sum-box.red { background: #fef2f2; border: 1px solid #fecaca; }
    @page { size: A4; margin: 0; }
    @media print {
      * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      body { background: white !important; }
      .page { margin: 0; page-break-after: always; break-after: page; box-shadow: none; width: 210mm; min-height: 297mm; padding: 12mm 15mm; }
      .page:last-child { page-break-after: auto; }
    }
  </style>
</head>
<body>${reportHtml}</body>
</html>`;

    const blob = new Blob([fullHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report_${reportType}_${reportMode}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      {/* Export Toolbar */}
      <ExportToolbar
        reportMode={reportMode}
        reportType={reportType}
        data={data}
        personalityData={personalityData}
        selectedParticipant={selectedParticipant}
        onExportPDF={handleExportPDF}
        onExportHTML={handleExportHTML}
        bandCfg={bandCfg}
        cutoff={cutoff}
        manifestThreshold={manifestThreshold}
      />

      {/* Report Content */}
      <div ref={containerRef} dangerouslySetInnerHTML={{ __html: reportHtml }} />
    </div>
  );
}

function ExportToolbar({
  reportMode, reportType, data, personalityData, selectedParticipant,
  onExportPDF, onExportHTML, bandCfg, cutoff, manifestThreshold
}) {
  const [showBundle, setShowBundle] = useState(false);
  const [bundling, setBundling] = useState(false);

  const participantName = data?.participants?.[selectedParticipant]?.name
    || personalityData?.participants?.[selectedParticipant]?.name
    || 'Select participant';

  const participantCount = data?.participantCount || personalityData?.participantCount || 0;

  const handleBundleExport = async (types) => {
    setBundling(true);
    try {
      const allParticipants = data?.participants || {};
      const allPersParticipants = personalityData?.participants || {};
      const ids = [...new Set([
        ...Object.keys(allParticipants),
        ...Object.keys(allPersParticipants),
      ])];

      const pages = [];

      for (const id of ids) {
        for (const type of types) {
          let html = '';
          try {
            if (type === 'cognitive' && allParticipants[id]) {
              const { generateCognitiveReport } = await import('@/lib/cognitive-report');
              html = generateCognitiveReport(allParticipants[id], allParticipants, true, cutoff, bandCfg, manifestThreshold, data?.batchNorms);
            } else if (type === 'neuro' && allParticipants[id]) {
              const { generateNeuroReport } = await import('@/lib/neuro-report');
              html = generateNeuroReport(allParticipants[id], allParticipants, true, cutoff, bandCfg, manifestThreshold, data?.batchNorms);
            } else if (type === 'personality' && allPersParticipants[id]) {
              const { generatePersonalityReport } = await import('@/lib/personality-report');
              html = generatePersonalityReport(allPersParticipants[id], allPersParticipants, true, cutoff);
            }
          } catch (e) {
            console.warn(`Error generating ${type} for ${id}:`, e);
          }
          if (html) pages.push(html);
        }
      }

      if (pages.length === 0) {
        alert('No reports to export.');
        return;
      }

      // Build standalone HTML
      const fullHtml = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<title>Batch Report Bundle</title>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; background: #f1f5f9; }
.page { width: 794px; min-height: 1123px; padding: 40px 48px; background: white; margin: 0 auto 20px; box-shadow: 0 1px 12px rgba(0,0,0,0.08); position: relative; overflow: hidden; font-size: 13px; line-height: 1.5; color: #1e293b; }
.page.cover-page { padding: 0; display: flex; flex-direction: column; justify-content: center; align-items: center; }
.hdr { padding: 12px 20px; border-radius: 8px; color: white; font-weight: 700; font-size: 16px; margin-bottom: 16px; }
.cd { background: white; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; margin-bottom: 12px; }
.g2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.g3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; }
.bd { display: inline-block; padding: 2px 10px; border-radius: 12px; font-size: 11px; font-weight: 600; color: white; }
.mr { display: flex; gap: 12px; margin-bottom: 12px; }
.sten { display: flex; gap: 2px; height: 28px; }
.sten-seg { flex: 1; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 700; color: white; opacity: 0.3; }
.sten-seg.active { opacity: 1; }
.sum-box { border-radius: 10px; padding: 16px; margin-bottom: 12px; }
.sum-box.green { background: #f0fdf4; border: 1px solid #bbf7d0; }
.sum-box.orange { background: #fffbeb; border: 1px solid #fde68a; }
.sum-box.red { background: #fef2f2; border: 1px solid #fecaca; }
@page { size: A4; margin: 0; }
@media print {
  * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { background: white !important; }
  .page { margin: 0; page-break-after: always; break-after: page; box-shadow: none; width: 210mm; min-height: 297mm; padding: 12mm 15mm; }
  .page:last-child { page-break-after: auto; }
}
</style>
</head>
<body>${pages.join('\n')}</body>
</html>`;

      const blob = new Blob([fullHtml], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `batch_bundle_${types.join('_')}_${ids.length}pax.html`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBundling(false);
      setShowBundle(false);
    }
  };

  return (
    <div className="no-print flex items-center gap-3 mb-4 p-3 bg-[var(--surface-2)] rounded-xl relative">
      <span className="text-sm font-semibold text-[var(--text-primary)] flex-1">
        {reportMode === 'individual'
          ? `Individual Report — ${participantName}`
          : `Batch Report (${participantCount} participants)`
        }
      </span>

      <button
        onClick={onExportPDF}
        className="px-4 py-2 rounded-lg bg-[var(--brand)] text-white text-sm font-semibold hover:opacity-90 transition-colors"
      >
        Export PDF
      </button>
      <button
        onClick={onExportHTML}
        className="px-4 py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)] text-sm font-semibold hover:bg-[var(--surface-3)] transition-colors"
      >
        Export HTML
      </button>

      {/* Bundle Export */}
      <div className="relative">
        <button
          onClick={() => setShowBundle(!showBundle)}
          className="px-4 py-2 rounded-lg bg-[var(--accent-orange)] text-white text-sm font-semibold hover:opacity-90 transition-colors"
        >
          {bundling ? 'Bundling...' : 'Bundle Export ▾'}
        </button>

        {showBundle && (
          <div className="absolute right-0 top-full mt-2 w-64 bg-[var(--surface)] border border-[var(--border)] rounded-xl shadow-xl z-50 p-3 space-y-2">
            <p className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-wider mb-2">Export All Participants</p>

            <BundleOption label="All Cognitive Reports" onClick={() => handleBundleExport(['cognitive'])} disabled={!data} />
            <BundleOption label="All Neuro Reports" onClick={() => handleBundleExport(['neuro'])} disabled={!data} />
            <BundleOption label="All Personality Reports" onClick={() => handleBundleExport(['personality'])} disabled={!personalityData} />

            <div className="border-t border-[var(--border)] pt-2 mt-2">
              <BundleOption label="Full Bundle (All Types)" onClick={() => handleBundleExport(['cognitive', 'neuro', 'personality'])} disabled={!data && !personalityData} accent />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function BundleOption({ label, onClick, disabled, accent }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
        disabled
          ? 'text-[var(--muted)] opacity-40 cursor-not-allowed'
          : accent
            ? 'bg-[var(--brand)] text-white hover:opacity-90'
            : 'text-[var(--text-primary)] hover:bg-[var(--surface-2)]'
      }`}
    >
      {label}
    </button>
  );
}
