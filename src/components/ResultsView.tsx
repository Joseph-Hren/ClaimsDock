import { Fragment } from 'react';
import DeleteResponseButton from './DeleteResponseButton';
import type { FeedbackResponse } from '../lib/study/feedback-response';
import { TRUST_OPTIONS } from '../lib/study/feedback-response';
import type { StudyRole } from '../lib/study/study-role';
import {
  ANCHOR_ROWS,
  OUTCOME_LABEL,
  OUTCOME_ORDER,
  OUTCOME_SHORT,
  SHORT_ACTION,
  ROLE_LABEL,
  ROLE_PLURAL,
  anchorCounts,
  formatDuration,
  groupByQuestion,
  median,
  outcomeCounts,
  secondsOnAssigned,
  timeline,
  trustIndexes,
  type OutcomeKind,
} from '../lib/study/results';
import styles from './ResultsView.module.css';

// Feedback results (2026-12-01): read from summary to detail — at a glance,
// then written answers grouped by question, then each response with its
// visit timeline. Server-rendered; responses expand with <details>, no JS.
// Counts are always shown, since a handful of responses must never read
// like a trend.

const ROLES: StudyRole[] = ['adjuster', 'investigator'];

const OUTCOME_CLASS: Record<OutcomeKind, string> = {
  agreed: styles.good,
  disagreed: styles.warning,
  no_action: styles.info,
  not_opened: styles.faint,
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

function byRole(responses: FeedbackResponse[]) {
  return ROLES.map((role) => ({ role, list: responses.filter((r) => r.role === role) })).filter((g) => g.list.length > 0);
}

export default function ResultsView({ responses, sample = false }: { responses: FeedbackResponse[]; sample?: boolean }) {
  const sorted = [...responses].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  const groups = byRole(sorted);
  const questions = groupByQuestion(sorted);

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {sample && (
          <p className={styles.banner} role="note">
            <strong>Sample data.</strong>{' '}Three made-up responses, to preview the layout (local only). Download
            and Delete are off in sample mode.
          </p>
        )}

        <header className={styles.header}>
          <h1 className={styles.title}>Feedback results</h1>
          <p className={styles.meta}>
            {groups.map((g) => `${ROLE_PLURAL[g.role]}: ${g.list.length}`).join(' · ')}
            {sorted[0] && ` · Latest ${formatDate(sorted[0].submittedAt)}`}
          </p>
          <div className={styles.headerActions}>
            {sample ? (
              <button className={styles.secondaryButton} disabled>
                Download JSON
              </button>
            ) : (
              <a className={styles.secondaryButton} href="/results/download" download>
                Download JSON
              </a>
            )}
          </div>
        </header>

        {sorted.length === 0 ? (
          <p className={styles.empty}>No responses yet.</p>
        ) : (
          <>
            <section aria-labelledby="glance-heading">
              <h2 id="glance-heading" className={styles.sectionTitle}>
                At a glance
              </h2>
              <div className={styles.glanceGrid}>
                <OutcomeCard groups={groups} />
                <TrustCard groups={groups} />
                <AnchorCard groups={groups} />
                <TimeCard groups={groups} />
              </div>
            </section>

            <section aria-labelledby="questions-heading">
              <h2 id="questions-heading" className={styles.sectionTitle}>
                By question
              </h2>
              <div className={styles.questionList}>
                {questions.map((q) => (
                  <div key={q.question} className={styles.card}>
                    <h3 className={styles.cardTitle}>{q.question}</h3>
                    <ul className={styles.answerList}>
                      {q.answers.map(({ response, context, text }) => (
                        <li key={response.id} className={styles.answer}>
                          <p className={styles.answerText}>{text}</p>
                          <p className={styles.attribution}>
                            {response.answers.jobTitle} · {ROLE_LABEL[response.role]}
                            {context && ` · ${context}`}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section aria-labelledby="responses-heading">
              <h2 id="responses-heading" className={styles.sectionTitle}>
                Responses
              </h2>
              <div className={styles.responseList}>
                {sorted.map((r) => (
                  <ResponseRow key={r.id} response={r} sample={sample} />
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

function OutcomeCard({ groups }: { groups: { role: StudyRole; list: FeedbackResponse[] }[] }) {
  return (
    <div className={styles.card}>
      <h3 className={styles.cardTitle}>Assigned claim</h3>
      {groups.map(({ role, list }) => {
        const counts = outcomeCounts(list);
        return (
          <div key={role} className={styles.barRow}>
            <p className={styles.rowLabel}>
              {ROLE_PLURAL[role]} <span className={styles.n}>n = {list.length}</span>
            </p>
            {/* One block per person (a unit chart), not a proportional bar:
                with a handful of responses, "1 of 2" should look like one
                person, not 50%. */}
            <div className={styles.units} aria-hidden="true">
              {OUTCOME_ORDER.flatMap((k) =>
                Array.from({ length: counts[k] }, (_, i) => <span key={`${k}-${i}`} className={`${styles.unit} ${OUTCOME_CLASS[k]}`} />),
              )}
            </div>
            <p className={styles.attribution}>
              {OUTCOME_ORDER.filter((k) => counts[k] > 0)
                .map((k) => `${counts[k]} ${OUTCOME_SHORT[k]}`)
                .join(' · ')}
            </p>
          </div>
        );
      })}
      <ul className={styles.legend}>
        {OUTCOME_ORDER.map((k) => (
          <li key={k}>
            <span className={`${styles.swatch} ${OUTCOME_CLASS[k]}`} />
            {OUTCOME_LABEL[k]}
          </li>
        ))}
      </ul>
    </div>
  );
}

function TrustCard({ groups }: { groups: { role: StudyRole; list: FeedbackResponse[] }[] }) {
  return (
    <div className={styles.card}>
      <h3 className={styles.cardTitle}>Trust in recommendations</h3>
      <div className={styles.dotPlot}>
        <span />
        {TRUST_OPTIONS.map((label) => (
          <span key={label} className={styles.dotHeader}>
            {label}
          </span>
        ))}
        {groups.map(({ role, list }) => {
          const indexes = trustIndexes(list);
          return (
            <Fragment key={role}>
              <span className={styles.rowLabel}>
                {ROLE_PLURAL[role]} <span className={styles.n}>n = {indexes.length}</span>
              </span>
              {TRUST_OPTIONS.map((label, i) => {
                const count = indexes.filter((x) => x === i).length;
                return (
                  <span key={label} className={styles.dotCell} aria-label={`${label}: ${count}`}>
                    {Array.from({ length: count }, (_, j) => (
                      <span key={j} className={styles.dot} />
                    ))}
                  </span>
                );
              })}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}

function AnchorCard({ groups }: { groups: { role: StudyRole; list: FeedbackResponse[] }[] }) {
  const counts = groups.map((g) => ({ role: g.role, counts: anchorCounts(g.list) }));
  return (
    <div className={styles.card}>
      <h3 className={styles.cardTitle}>Did Anchor help them decide?</h3>
      <table className={styles.table}>
        <thead>
          <tr>
            <th />
            {counts.map((c) => (
              <th key={c.role}>{ROLE_PLURAL[c.role]}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ANCHOR_ROWS.map((row) => (
            <tr key={row}>
              <th scope="row">{row}</th>
              {counts.map((c) => (
                <td key={c.role}>{c.counts[row]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TimeCard({ groups }: { groups: { role: StudyRole; list: FeedbackResponse[] }[] }) {
  return (
    <div className={styles.card}>
      <h3 className={styles.cardTitle}>Time on the assigned claim</h3>
      {groups.map(({ role, list }) => {
        const seconds = list.map(secondsOnAssigned).filter((s) => s > 0);
        const mid = median(seconds);
        return (
          <div key={role} className={styles.timeRow}>
            <p className={styles.rowLabel}>
              {ROLE_PLURAL[role]} <span className={styles.n}>n = {seconds.length}</span>
            </p>
            <p className={styles.bigNumber}>{mid === null ? '—' : formatDuration(mid)}</p>
            {seconds.length > 1 && (
              <p className={styles.attribution}>
                median · range {formatDuration(Math.min(...seconds))} to {formatDuration(Math.max(...seconds))}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

function ResponseRow({ response: r, sample }: { response: FeedbackResponse; sample: boolean }) {
  const o = r.summary.assigned;
  const a = r.answers;
  const anchorExchanges = r.activity.flatMap((e) => (e.type === 'anchor' ? [e] : []));
  const denials = r.activity.flatMap((e) => (e.type === 'action' && e.denial ? [e] : []));
  const rows: [string, string][] = (
    [
      ['Name', a.name],
      ['Email', a.email],
      ['Found the claim?', [a.foundClaim, a.notFoundWhy].filter(Boolean).join(': ')],
      ['What stopped them', [a.noActionReason, a.noActionMore].filter(Boolean).join(': ')],
      ['What they checked', a.agreedChecked],
      ['What made the difference', a.disagreedWhy],
      ['Anchor helped?', [a.anchorHelped, a.anchorWhy].filter(Boolean).join(': ')],
      ['Why not Anchor', a.noAnchorWhy],
      ['Other claims', a.otherClaimsNote],
      ['Trust', [a.trust, a.trustWhy].filter(Boolean).join(': ')],
      ['Anything else', a.anythingElse],
    ] as [string, string][]
  ).filter(([, v]) => v.trim());

  return (
    <details className={styles.response}>
      <summary className={styles.responseSummary}>
        <span className={styles.responseDate}>{formatDate(r.submittedAt)}</span>
        <span className={styles.responseWho}>
          <strong>{a.jobTitle}</strong>
          <span className={styles.attribution}>{ROLE_LABEL[r.role]}</span>
        </span>
        <span className={`${styles.pill} ${OUTCOME_CLASS[o.kind]}`}>
          {o.kind === 'agreed' || o.kind === 'disagreed' ? `${SHORT_ACTION[o.action]} · ClaimsDock: ${o.recommended}` : OUTCOME_LABEL[o.kind]}
        </span>
        <span className={styles.responseTrust}>{a.trust ? `Trust: ${a.trust}` : 'Trust: —'}</span>
        <span className={styles.responseIcons}>
          {anchorExchanges.length > 0 && <span title="Used Anchor">Anchor</span>}
          {a.email && <span title="Left an email">Email</span>}
        </span>
      </summary>

      <div className={styles.responseBody}>
        <div>
          <h4 className={styles.subTitle}>
            Answers · {r.assignedClaim} ({r.assignedPatient}){r.assignedFallback && ' · backup claim that week'}
          </h4>
          <dl className={styles.answers}>
            {rows.map(([k, v]) => (
              <div key={k} className={styles.answerRow}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>

          {denials.map((d) => (
            <div key={d.at} className={styles.denial}>
              <h4 className={styles.subTitle}>Denial justification · {d.claim}</h4>
              <dl className={styles.answers}>
                {[
                  ['Specific reason', d.denial?.specificReason],
                  ['Plan provision', d.denial?.planPolicyProvision],
                  ['Rule or standard', d.denial?.internalRuleOrStandard],
                  ['What could change it', d.denial?.reversalCriteria],
                ].map(([k, v]) => (
                  <div key={k} className={styles.answerRow}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}

          {anchorExchanges.length > 0 && (
            <details className={styles.anchorBlock}>
              <summary className={styles.subTitle}>Anchor exchanges ({anchorExchanges.length})</summary>
              {anchorExchanges.map((e) => (
                <div key={e.at} className={styles.exchange}>
                  <p className={styles.exchangeQ}>{e.question}</p>
                  <p className={styles.exchangeA}>{e.answer}</p>
                </div>
              ))}
            </details>
          )}
        </div>

        <div>
          <h4 className={styles.subTitle}>Visit timeline</h4>
          <ol className={styles.timeline}>
            {timeline(r.activity).map((t, i) => (
              <li key={i} className={t.disagreed ? styles.timelineFlag : undefined}>
                <span className={styles.timelineTime}>{t.time}</span>
                <span>
                  {t.text}
                  {t.detail && <span className={styles.timelineDetail}>Note: {t.detail}</span>}
                </span>
              </li>
            ))}
          </ol>
          <div className={styles.responseActions}>
            <DeleteResponseButton id={r.id} disabled={sample} />
          </div>
        </div>
      </div>
    </details>
  );
}
