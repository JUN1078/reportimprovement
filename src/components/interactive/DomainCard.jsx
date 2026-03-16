import { motion } from 'framer-motion';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { getClassification, percentileToSten } from '@/lib/data-processor';
import { DEFAULT_BAND_CFG } from '@/data/game-config';

function getBandVariant(label) {
  if (label === 'Superior') return 'default';
  if (label === 'High Average') return 'success';
  if (label === 'Average') return 'warning';
  if (label === 'Low Average') return 'warning';
  return 'destructive';
}

export default function DomainCard({ name, percentile, sten, color, description, index = 0, bandCfg = DEFAULT_BAND_CFG }) {
  const cls = getClassification(percentile, bandCfg);
  const stenVal = sten || percentileToSten(percentile);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
    >
      <Card className="hover:shadow-md transition-shadow overflow-hidden">
        <div className="h-1" style={{ background: color }} />
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h4 className="font-bold text-sm text-[var(--text-primary)]">{name}</h4>
              {description && (
                <p className="text-[11px] text-[var(--muted)] mt-0.5 line-clamp-2">{description}</p>
              )}
            </div>
            <Badge variant={getBandVariant(cls.label)} className="ml-2 shrink-0">
              {cls.label}
            </Badge>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--muted)]">Percentile</span>
              <span className="font-bold" style={{ color: cls.color }}>{Math.round(percentile)}th</span>
            </div>
            <Progress value={percentile} indicatorColor={cls.color} className="h-2.5" />
          </div>

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-[var(--border)]">
            <span className="text-xs text-[var(--muted)]">STEN Score</span>
            <div className="flex gap-0.5">
              {Array.from({ length: 10 }, (_, i) => (
                <div
                  key={i}
                  className="w-4 h-5 rounded-sm flex items-center justify-center text-[8px] font-bold transition-all"
                  style={{
                    background: i < stenVal ? cls.color : 'var(--surface-3)',
                    color: i < stenVal ? 'white' : 'var(--muted)',
                    opacity: i < stenVal ? 1 : 0.4,
                  }}
                >
                  {i + 1}
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
