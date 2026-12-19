import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import api, { errMsg } from '../../api';
import { Button, Card, PageHeader, Spinner, Textarea, useToast } from '../../components/ui';

/**
 * Same format the mobile app understands:
 *
 *   Q: Question here?
 *   A: Answer here. (can continue on next lines)
 *
 *   Q: Next question?
 *   A: Next answer.
 */
const Q_RE = /^q\s*[:：.\-]\s*/i;
const A_RE = /^a\s*[:：.\-]\s*/i;

// lucide me brand icons nahi hote, isliye inline SVG
function WhatsAppIcon({ className = 'h-6 w-6' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.84 9.84 0 0 0 12.04 2zm0 18.15h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.24-8.23 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.22-8.23 8.22zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.23-.16-.48-.29z" />
    </svg>
  );
}

function parseFaq(text) {
  const items = [];
  const problems = [];
  let cur = null;
  let mode = null;

  const push = () => {
    if (!cur) return;
    if (cur.question.trim() && cur.answer.trim()) {
      items.push({ question: cur.question.trim(), answer: cur.answer.trim() });
    } else {
      problems.push(
        cur.question.trim()
          ? `"${cur.question.trim().slice(0, 60)}" ka answer (A:) missing hai`
          : 'Ek Q: ka sawaal khali hai'
      );
    }
  };

  for (const raw of text.replace(/\r\n/g, '\n').split('\n')) {
    const line = raw.trim();
    if (Q_RE.test(line)) {
      push();
      cur = { question: line.replace(Q_RE, ''), answer: '' };
      mode = 'q';
    } else if (A_RE.test(line)) {
      if (!cur) {
        problems.push('Ek A: line bina Q: ke mili, wo app me nahi dikhegi');
        continue;
      }
      cur.answer = line.replace(A_RE, '');
      mode = 'a';
    } else if (line && cur) {
      if (mode === 'a') cur.answer += '\n' + line;
      else cur.question += ' ' + line;
    } else if (line && !cur) {
      problems.push(`"${line.slice(0, 60)}" se pehle Q: nahi hai, ye line ignore hogi`);
    }
  }
  push();

  return { items, problems };
}

const HINT = `Q: Your question here?
A: Your answer here. Answer agli lines me bhi continue ho sakta hai.

Q: Next question?
A: Next answer.`;

export default function FaqEditor() {
  const toast = useToast();
  const [text, setText] = useState('');
  const [saved, setSaved] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // WhatsApp number
  const [wa, setWa] = useState('');
  const [waSaved, setWaSaved] = useState('');
  const [waSaving, setWaSaving] = useState(false);
  const [waError, setWaError] = useState('');

  const load = () => {
    setLoading(true);
    setLoadError('');
    api
      .get('/admin/faq')
      .then(({ data }) => {
        const c = data?.content ?? '';
        setText(c);
        setSaved(c);
        const n = data?.whatsapp_number ?? '';
        setWa(n);
        setWaSaved(n);
      })
      .catch((e) => setLoadError(errMsg(e)))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const { items, problems } = useMemo(() => parseFaq(text), [text]);
  const dirty = text !== saved;
  const waDirty = wa !== waSaved;

  // Warn before leaving the tab with unsaved changes
  useEffect(() => {
    if (!dirty && !waDirty) return undefined;
    const h = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty, waDirty]);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.put('/admin/faq', { content: text });
      setSaved(text);
      toast.success('FAQs updated');
    } catch (err) {
      if (err.response?.status === 422) {
        setError(err.response.data?.errors?.content?.[0] || err.response.data?.message || 'Invalid content');
      }
      toast.error(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const saveWhatsapp = async () => {
    setWaSaving(true);
    setWaError('');
    try {
      const { data } = await api.put('/admin/faq/whatsapp', { whatsapp_number: wa });
      const n = data?.whatsapp_number ?? '';
      setWa(n);
      setWaSaved(n);
      toast.success('WhatsApp number updated');
    } catch (err) {
      if (err.response?.status === 422) {
        setWaError(err.response.data?.errors?.whatsapp_number?.[0] || 'Invalid number');
      }
      toast.error(errMsg(err));
    } finally {
      setWaSaving(false);
    }
  };

  if (loading) return <Spinner />;
  if (loadError) {
    return (
      <Card className="p-6">
        <p className="text-sm text-red-600">{loadError}</p>
        <Button variant="ghost" className="mt-4" onClick={load}>Retry</Button>
      </Card>
    );
  }

  return (
    <>
      <PageHeader title="FAQs" />

      <form onSubmit={submit}>
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="space-y-4 p-5 lg:col-span-2">
            <Textarea
              label="FAQ content"
              rows={22}
              value={text}
              onChange={(e) => setText(e.target.value)}
              error={error}
              placeholder={HINT}
              spellCheck={false}
              style={{ fontFamily: 'ui-monospace, Menlo, Consolas, monospace', lineHeight: 1.6 }}
            />
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" loading={saving} disabled={!dirty}>Save changes</Button>
              <Button type="button" variant="ghost" disabled={!dirty || saving} onClick={() => setText(saved)}>
                Discard changes
              </Button>
              {dirty && <span className="text-xs font-medium text-amber-700">Unsaved changes</span>}
            </div>
          </Card>

          <div className="space-y-6">
            <Card className="p-5">
              <h3 className="text-sm font-semibold text-gray-900">Format</h3>
              <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-gray-50 p-3 text-xs leading-relaxed text-gray-700">
                {HINT}
              </pre>
              <p className="mt-3 text-xs text-gray-500">
                Har FAQ ke beech ek khali line rakho. Bina <b>Q:</b> / <b>A:</b> wali FAQ app me nahi dikhegi.
              </p>
            </Card>

            <Card className="p-5">
              <h3 className="text-sm font-semibold text-gray-900">WhatsApp number</h3>
              <div className="mt-3 flex items-center gap-2">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-600">
                  <WhatsAppIcon />
                </span>
                <input
                  type="tel"
                  value={wa}
                  onChange={(e) => setWa(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault(); // FAQ form submit na ho
                      if (waDirty && !waSaving) saveWhatsapp();
                    }
                  }}
                  placeholder="+919876543210"
                  className="h-10 min-w-0 flex-1 rounded-lg border border-gray-300 px-3 text-sm outline-none focus:border-gray-900"
                />
                <Button type="button" loading={waSaving} disabled={!waDirty} onClick={saveWhatsapp}>
                  Save
                </Button>
              </div>
              {waError && <p className="mt-2 text-xs text-red-600">{waError}</p>}
            </Card>
          </div>
        </div>
      </form>
    </>
  );
}