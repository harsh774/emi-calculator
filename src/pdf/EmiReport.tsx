import { Document, Line, Page, Path, Rect, StyleSheet, Svg, Text, View } from '@react-pdf/renderer'
import type { ReportData } from './reportData'

// A4 in points. The design boards are 794x1123 px, so sizes are scaled by 0.75,
// except that no text goes below 12pt.
const PAGE_W = 595
const PAD_X = 36
const CONTENT_W = PAGE_W - PAD_X * 2

const C = {
  ink: '#0F1B2D', muted: '#4F5B6D', navy: '#12305E', blue: '#1E4E9A', bar: '#1D4A93',
  green: '#187A44', greenDark: '#145C35', greenSoft: '#E6F4EC', amber: '#E39A2D',
  line: '#D5DCE7', grid: '#E3E8F0', tint: '#EEF3FB', grey: '#6B7686',
}
// Schedule rows: 12pt text at a fixed line height, plus the row rule.
const ROW_LINE = 13.8
const ROW_RULE = 0.75
const REG = 'Helvetica'
const BOLD = 'Helvetica-Bold'

const s = StyleSheet.create({
  page: { paddingHorizontal: PAD_X, paddingTop: 36, paddingBottom: 72, fontFamily: REG, fontSize: 12, color: C.ink, backgroundColor: '#fff' },
  topBar: { position: 'absolute', top: 0, left: 0, right: 0, height: 4.5, backgroundColor: C.bar },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brand: { flexDirection: 'row', alignItems: 'center' },
  brandName: { fontFamily: BOLD, fontSize: 14, color: C.navy, marginLeft: 6 },
  muted: { color: C.muted },
  h1: { fontFamily: BOLD, fontSize: 24, color: C.navy, marginTop: 18 },
  h2: { fontFamily: BOLD, fontSize: 14, color: C.navy },
  lead: { marginTop: 4, color: C.muted },
  cards: { flexDirection: 'row', marginTop: 14 },
  card: { flex: 1, paddingVertical: 7, paddingHorizontal: 6, borderWidth: 0.75, borderColor: C.line, borderRadius: 7.5 },
  cardValue: { fontFamily: BOLD, fontSize: 13, marginTop: 2 },
  hero: { flexDirection: 'row', marginTop: 12, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 10, backgroundColor: C.tint, borderWidth: 0.75, borderColor: C.line },
  kicker: { fontFamily: BOLD, fontSize: 12, letterSpacing: 1.2, color: C.navy },
  emi: { fontFamily: BOLD, fontSize: 28, color: C.green },
  dlRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  dd: { fontFamily: BOLD },
  split: { flexDirection: 'row', height: 6, marginTop: 3 },
  section: { marginTop: 14 },
  th: { fontFamily: BOLD, paddingHorizontal: 6 },
  td: { paddingHorizontal: 6, textAlign: 'right' },
  tr: { flexDirection: 'row', borderBottomWidth: 0.75, borderBottomColor: C.line },
  thead: { flexDirection: 'row', borderBottomWidth: 1.1, borderBottomColor: C.navy },
  tfoot: { flexDirection: 'row', borderTopWidth: 1.1, borderTopColor: C.navy },
  legend: { flexDirection: 'row', alignItems: 'center' },
  footer: { position: 'absolute', left: PAD_X, right: PAD_X, bottom: 30, flexDirection: 'row', justifyContent: 'space-between', paddingTop: 7, borderTopWidth: 0.75, borderTopColor: C.line, color: C.muted },
})

function Logo() {
  return (
    <Svg width={16.5} height={16.5} viewBox="0 0 32 32">
      <Rect x={0} y={0} width={32} height={32} rx={9} fill="#22A45D" />
      <Rect x={7} y={8} width={18} height={4} rx={2} fill="#fff" />
      <Rect x={7} y={14} width={13} height={4} rx={2} fill="#fff" />
      <Rect x={7.9} y={20.9} width={8.2} height={2.2} rx={1.1} fill="none" stroke="#fff" strokeWidth={1.8} />
    </Svg>
  )
}

function Header({ date }: { date: string }) {
  return (
    <>
      <View style={s.topBar} fixed />
      <View style={s.header}>
        <View style={s.brand}><Logo /><Text style={s.brandName}>Kistly</Text></View>
        <Text style={s.muted}>Loan EMI report · {date}</Text>
      </View>
    </>
  )
}

function Footer({ page }: { page: number }) {
  return (
    <View style={s.footer} fixed>
      <Text>Estimate only. Not a loan offer or financial advice.</Text>
      <Text>Page {page} of 2</Text>
    </View>
  )
}

function Pair({ label, value, color, strong }: { label: string; value: string; color?: string; strong?: boolean }) {
  return (
    <View style={[s.dlRow, strong ? { paddingTop: 5, borderTopWidth: 0.75, borderTopColor: C.line } : {}]}>
      <Text style={strong ? { fontFamily: BOLD } : s.muted}>{label}</Text>
      <Text style={[s.dd, { color: color ?? C.ink }]}>{value}</Text>
    </View>
  )
}

// Chart paths come in a 1000x300 box; redraw them at the real size so strokes stay even.
function fit(d: string, w: number, h: number): string {
  return d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) =>
    ((Number(x) / 1000) * w).toFixed(1) + ' ' + ((Number(y) / 300) * h).toFixed(1))
}

function Chart({ data }: { data: ReportData }) {
  const c = data.chart
  const left = 52, w = CONTENT_W - left - 8, h = 150
  const pill = (text: string, pct: number, bg: string, fg: string) => {
    const pw = text.length * 7.4 + 14
    const x = Math.min(Math.max((pct / 100) * w - pw / 2, 0), w - pw)
    return (
      <View style={{ position: 'absolute', top: 3, left: left + x, width: pw, paddingVertical: 1, borderRadius: 8, backgroundColor: bg }}>
        <Text style={{ fontFamily: BOLD, color: fg, textAlign: 'center' }}>{text}</Text>
      </View>
    )
  }
  return (
    <View>
      <View style={{ position: 'relative', height: h, marginTop: 9 }}>
        {c.yTicks.map((t, i) => (
          <Text key={i} style={{ position: 'absolute', left: 0, width: left - 5, top: (t.top / 100) * h - 7, textAlign: 'right', color: C.muted }}>{t.label}</Text>
        ))}
        <Svg width={w} height={h} style={{ position: 'absolute', left, top: 0 }}>
          {c.yTicks.map((t, i) => (
            <Line key={i} x1={0} x2={w} y1={(t.top / 100) * h} y2={(t.top / 100) * h} stroke={C.grid} strokeWidth={0.75} />
          ))}
          {c.todayLeft !== null && (
            <>
              <Rect x={0} y={0} width={(c.todayLeft / 100) * w} height={h} fill={C.blue} fillOpacity={0.06} />
              <Line x1={(c.todayLeft / 100) * w} x2={(c.todayLeft / 100) * w} y1={0} y2={h} stroke={C.blue} strokeWidth={0.75} strokeDasharray="3 3" />
            </>
          )}
          {c.basePath && <Path d={fit(c.basePath, w, h)} fill="none" stroke={C.grey} strokeWidth={1.1} strokeDasharray="4 3" />}
          <Path d={fit(c.balPath, w, h)} fill="none" stroke={C.blue} strokeWidth={1.5} strokeLinejoin="round" />
          <Path d={fit(c.paidPath, w, h)} fill="none" stroke={C.green} strokeWidth={1.5} strokeLinejoin="round" />
        </Svg>
        {c.todayLeft !== null && pill('Today', c.todayLeft, C.tint, C.navy)}
        {c.endLeft !== null && pill(c.endLabel, c.endLeft, C.greenSoft, C.greenDark)}
      </View>
      <View style={{ position: 'relative', height: 16, marginTop: 4 }}>
        {c.xTicks.map((t, i) => {
          const x = Math.min(Math.max((t.left / 100) * w - 25, -20), w - 40)
          return <Text key={i} style={{ position: 'absolute', left: left + x, width: 50, textAlign: 'center', color: C.muted }}>{t.label}</Text>
        })}
      </View>
    </View>
  )
}

function LegendKey({ color, dashed }: { color: string; dashed?: boolean }) {
  return (
    <Svg width={12} height={4} style={{ marginRight: 4 }}>
      <Line x1={0} x2={12} y1={2} y2={2} stroke={color} strokeWidth={1.5} strokeDasharray={dashed ? '3 2' : undefined} />
    </Svg>
  )
}

function SummaryPage({ data }: { data: ReportData }) {
  const c = data.chart
  const pct = data.principalPct
  return (
    <Page size="A4" style={s.page}>
      <Header date={data.generatedOn} />
      <Text style={s.h1}>Your loan EMI report</Text>
      <Text style={s.lead}>Based on the figures you entered in the Loan EMI Calculator.</Text>

      <View style={s.cards}>
        {data.inputs.map((it, i) => (
          <View key={it.label} style={[s.card, i ? { marginLeft: 7.5 } : {}]}>
            <Text style={s.muted}>{it.label}</Text>
            <Text style={s.cardValue}>{it.value}</Text>
            <Text style={[s.muted, { marginTop: 2 }]}>{it.sub}</Text>
          </View>
        ))}
      </View>

      <View style={s.hero}>
        <View style={{ flex: 1, paddingRight: 12 }}>
          <Text style={s.kicker}>MONTHLY EMI</Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', marginTop: 3 }}>
            <Text style={[s.emi, data.emi.length > 13 ? { fontSize: 22 } : {}]}>{data.emi}</Text>
            <Text style={{ fontFamily: BOLD, marginLeft: 4, marginBottom: 4 }}>/ month</Text>
          </View>
          <Text style={{ marginTop: 4, lineHeight: 1.4 }}>{data.summary}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Pair label="Principal" value={data.principal} />
          <Pair label="Total interest" value={data.interest} />
          {data.saved !== null && <Pair label="Interest saved" value={data.saved} color={C.green} />}
          <Pair label="Total payable" value={data.total} strong />
          <View style={s.split}>
            <View style={{ width: pct + '%', borderRadius: 3, backgroundColor: C.blue }} />
            <View style={{ flex: 1, marginLeft: 1.5, borderRadius: 3, backgroundColor: C.amber }} />
          </View>
          <View style={[s.dlRow, { marginTop: 3, marginBottom: 0 }]}>
            <Text style={s.muted}>Principal {pct}%</Text>
            <Text style={s.muted}>Interest {100 - pct}%</Text>
          </View>
        </View>
      </View>

      {data.today && (
        <View style={s.section}>
          <Text style={s.h2}>Your loan today</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 7 }}>
            {data.today.map(p => (
              <View key={p.label} style={{ width: (CONTENT_W - 24) / 2 }}><Pair label={p.label} value={p.value} /></View>
            ))}
          </View>
          {data.options && (
              <View style={{ marginTop: 6 }}>
                <View style={[s.thead, { paddingBottom: 3 }]}>
                  <Text style={[s.th, { width: '40%' }]}>After part-payment</Text>
                  <Text style={[s.th, { width: '22%', textAlign: 'right' }]}>EMI</Text>
                  <Text style={[s.th, { width: '14%', textAlign: 'right' }]}>Left</Text>
                  <Text style={[s.th, { width: '24%', textAlign: 'right' }]}>Saves</Text>
                </View>
                {data.options.map((o, i) => (
                  <View key={o.name} style={[s.tr, { paddingVertical: 4 }, i === data.options!.length - 1 ? { borderBottomWidth: 0 } : {}]}>
                    <Text style={{ width: '40%', paddingHorizontal: 6, fontFamily: o.chosen ? BOLD : REG }}>{o.name}{o.chosen ? ' (chosen)' : ''}</Text>
                    <Text style={[s.td, { width: '22%' }]}>{o.emi}</Text>
                    <Text style={[s.td, { width: '14%' }]}>{o.left}</Text>
                    <Text style={[s.td, { width: '24%' }, o.chosen ? { fontFamily: BOLD, color: C.green } : {}]}>{o.saves}</Text>
                  </View>
                ))}
              </View>
          )}
        </View>
      )}

      <View style={s.section}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={s.h2}>Loan progress</Text>
          <View style={s.legend}>
            <LegendKey color={C.blue} /><Text>Balance owed</Text>
            <View style={{ width: 10 }} />
            <LegendKey color={C.green} /><Text>Total paid</Text>
            {c.basePath && (
              <>
                <View style={{ width: 10 }} />
                <LegendKey color={C.grey} dashed /><Text>Without part-payment</Text>
              </>
            )}
          </View>
        </View>
        <Chart data={data} />
        <Text style={{ marginTop: 8 }}>
          {c.crossText ? c.crossText + ' ' : ''}The full year-by-year schedule is on page 2.
        </Text>
      </View>
      <Footer page={1} />
    </Page>
  )
}

function SchedulePage({ data }: { data: ReportData }) {
  // Squeeze row padding so even a 40-year schedule (42 rows with header and total)
  // fits on one page at 12pt. Space below the lead line: 842 - 36 top - 56 bottom
  // - ~90 for header, title and lead = ~660pt; 640 leaves a margin.
  const avail = 640
  const rowH = avail / (data.rows.length + 2)
  const pad = Math.max(0, Math.min(4.5, (rowH - ROW_LINE - ROW_RULE) / 2))
  const cols = ['24%', '19%', '19%', '19%', '19%']
  const lh = { fontSize: 12, lineHeight: ROW_LINE / 12 }
  const cell = (i: number) => (i === 0 ? [lh, { width: cols[0], paddingHorizontal: 6 }] : [s.td, lh, { width: cols[i], paddingHorizontal: 4 }])
  return (
    <Page size="A4" style={[s.page, { paddingBottom: 56 }]}>
      <Header date={data.generatedOn} />
      <Text style={[s.h1, { fontSize: 18 }]}>Repayment schedule</Text>
      <Text style={s.lead}>{data.scheduleNote}</Text>
      <View style={{ marginTop: 10 }}>
        <View style={[s.thead, { paddingVertical: pad }]}>
          {['Year', 'Principal (Rs.)', 'Interest (Rs.)', 'Total paid (Rs.)', 'Balance (Rs.)'].map((h, i) => (
            <Text key={h} style={[s.th, lh, { width: cols[i], textAlign: i ? 'right' : 'left' }, i ? { paddingHorizontal: 4 } : {}]}>{h}</Text>
          ))}
        </View>
        {data.rows.map((r, i) => (
          <View key={i} style={[s.tr, { paddingVertical: pad }, i === data.rows.length - 1 ? { borderBottomWidth: 0 } : {}]} wrap={false}>
            <Text style={[...cell(0), { fontFamily: BOLD }]}>{r.year}</Text>
            <Text style={cell(1)}>{r.principal}</Text>
            <Text style={cell(2)}>{r.interest}</Text>
            <Text style={cell(3)}>{r.total}</Text>
            <Text style={[...cell(4), { fontFamily: BOLD }]}>{r.balance}</Text>
          </View>
        ))}
        <View style={[s.tfoot, { paddingVertical: pad }]}>
          <Text style={[...cell(0), { fontFamily: BOLD }]}>Total</Text>
          <Text style={[...cell(1), { fontFamily: BOLD }]}>{data.totals.principal}</Text>
          <Text style={[...cell(2), { fontFamily: BOLD }]}>{data.totals.interest}</Text>
          <Text style={[...cell(3), { fontFamily: BOLD }]}>{data.totals.total}</Text>
          <Text style={[...cell(4), { fontFamily: BOLD }]}>0</Text>
        </View>
      </View>
      <Footer page={2} />
    </Page>
  )
}

export default function EmiReport({ data }: { data: ReportData }) {
  return (
    <Document title="Loan EMI report" author="Kistly">
      <SummaryPage data={data} />
      <SchedulePage data={data} />
    </Document>
  )
}
