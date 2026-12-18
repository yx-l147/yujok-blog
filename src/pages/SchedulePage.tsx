import { useMemo, useState } from 'react';
import { scheduleTerm, type ScheduleCourse } from '../data/schedule';

const DAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

const COURSE_COLORS: Record<string, string> = {
  azure: '#7C95FF',
  amber: '#CBB07A',
  jade: '#68D3A8',
  coral: '#D97C62',
  plum: '#B89DFF',
  sage: '#83AD99',
};

export function SchedulePage() {
  const [selectedWeek, setSelectedWeek] = useState<number>(scheduleTerm.startWeek);
  const [activeCourse, setActiveCourse] = useState<ScheduleCourse | null>(scheduleTerm.courses[0] ?? null);

  const weekMeta = scheduleTerm.weeks.find((w) => w.week === selectedWeek);
  const activeCourses = useMemo(
    () => scheduleTerm.courses.filter((c) => c.weeks.includes(selectedWeek)),
    [selectedWeek]
  );

  return (
    <div>
      <header className="editorial-head">
        <div>
          <h1 className="display-title">学期课程表</h1>
          <p className="lead" style={{ fontFamily: 'var(--font-serif-cn)' }}>
            潍坊学院 {scheduleTerm.semester} 第 {scheduleTerm.startWeek}–{scheduleTerm.endWeek} 周课程网格，点击任意时段检视地点与周次。
          </p>
        </div>
        {weekMeta && (
          <div className="mono-num editorial-head-aside" style={{ color: 'var(--ochre)' }}>
            第 {selectedWeek} 周 · {weekMeta.start} ~ {weekMeta.end}
          </div>
        )}
      </header>

      {/* Clean Underlined Week Selector */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14, marginBottom: 24 }}>
        <div className="tab-bar" style={{ gap: 12 }}>
          {scheduleTerm.weeks.map((w) => (
            <button
              key={w.week}
              type="button"
              className={`tab-item ${selectedWeek === w.week ? 'active' : ''}`}
              style={{ fontSize: 12 }}
              onClick={() => setSelectedWeek(w.week)}
            >
              W{w.week}
            </button>
          ))}
        </div>
        <span className="mono-num" style={{ color: 'var(--ink-2)' }}>
          本周 {activeCourses.length} 节次课程
        </span>
      </div>

      {/* Swiss Open Hairline Timetable Matrix */}
      <div style={{ overflowX: 'auto', borderTop: '1px solid var(--line-strong)', borderBottom: '1px solid var(--line-strong)', marginBottom: 28 }}>
        <table style={{ width: '100%', minWidth: 780, borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr>
              <th style={{ padding: '12px 10px', borderBottom: '1px solid var(--line-strong)', borderRight: '1px solid var(--line)', textAlign: 'left', width: 92 }} className="mono-num">
                节次
              </th>
              {DAYS.map((d) => (
                <th key={d} style={{ padding: '12px 8px', borderBottom: '1px solid var(--line-strong)', borderRight: '1px solid var(--line)', textAlign: 'center' }} className="mono-num">
                  {d}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {scheduleTerm.periods.map((p) => (
              <tr key={p.index}>
                <td style={{ padding: '10px', borderBottom: '1px solid var(--line)', borderRight: '1px solid var(--line)', verticalAlign: 'top' }}>
                  <div className="mono-num" style={{ color: 'var(--ink)' }}>{p.label}</div>
                  <div className="mono-num" style={{ fontSize: 10 }}>{p.start}-{p.end}</div>
                </td>
                {[1, 2, 3, 4, 5, 6, 7].map((day) => {
                  const starting = activeCourses.find((c) => c.day === day && c.periodStart === p.index);
                  const covered = activeCourses.find((c) => c.day === day && c.periodStart < p.index && c.periodEnd >= p.index);
                  if (covered) return null;
                  if (!starting) {
                    return <td key={day} style={{ borderBottom: '1px solid var(--line)', borderRight: '1px solid var(--line)', height: 44 }} />;
                  }
                  const span = starting.periodEnd - starting.periodStart + 1;
                  const cColor = COURSE_COLORS[starting.colorKey] ?? '#7C95FF';
                  const isSel = activeCourse?.id === starting.id;
                  return (
                    <td
                      key={day}
                      rowSpan={span}
                      onClick={() => setActiveCourse(starting)}
                      style={{
                        cursor: 'pointer',
                        padding: '10px 11px',
                        verticalAlign: 'top',
                        borderBottom: '1px solid var(--line)',
                        borderRight: '1px solid var(--line)',
                        background: isSel ? 'var(--ochre-soft)' : 'transparent',
                        borderLeft: `2px solid ${cColor}`,
                        transition: 'background-color 0.18s ease',
                      }}
                    >
                      <div style={{ fontFamily: 'var(--font-serif-cn)', fontSize: 13.5, marginBottom: 4 }}>{starting.title}</div>
                      <div className="mono-num" style={{ fontSize: 10.5, color: cColor }}>{starting.location}</div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Selected Course Open Footer */}
      {activeCourse && (
        <div style={{ borderLeft: `2px solid ${COURSE_COLORS[activeCourse.colorKey] ?? 'var(--ochre)'}`, paddingLeft: 18 }}>
          <div className="mono-num" style={{ color: 'var(--ochre)', marginBottom: 4 }}>
            {DAYS[activeCourse.day - 1]} · 第 {activeCourse.periodStart}–{activeCourse.periodEnd} 节 · {activeCourse.location}
          </div>
          <h3 className="serif-h3" style={{ marginBottom: 6 }}>{activeCourse.title}</h3>
          <div style={{ fontSize: 13.5, color: 'var(--ink-2)' }}>
            {activeCourse.teacher ? `教师：${activeCourse.teacher} · ` : ''}
            周次：第 {activeCourse.weeks.join('、')} 周
            {activeCourse.note ? ` · ${activeCourse.note}` : ''}
          </div>
        </div>
      )}
    </div>
  );
}
